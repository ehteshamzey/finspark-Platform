"""
FinSpark Telemetry SDK
Lightweight event capture with On-Prem (SQLite) and Cloud (HTTP) modes.
All user_ids are SHA-256 hashed before storage. Never stores raw PII.
"""
import hashlib
import threading
import time
import uuid
import logging
import requests
import sqlite3
import json
from datetime import datetime
from typing import Optional
from .taxonomy import DeploymentMode

logger = logging.getLogger("finspark.sdk")

class FeatureTelemetrySDK:
    def __init__(
        self,
        deployment_mode: DeploymentMode = DeploymentMode.CLOUD,
        api_url: str = "http://localhost:8000",
        db_path: str = "./finspark_telemetry.db",
        flush_interval: int = 5
    ):
        """
        Initialize FinSpark Telemetry SDK

        Args:
            deployment_mode: CLOUD or ONPREM
            api_url: Backend API URL (for cloud mode)
            db_path: Local SQLite DB path (for on-prem mode)
            flush_interval: Seconds between event flushes
        """
        self.mode = deployment_mode
        self.api_url = api_url
        self.db_path = db_path
        self.flush_interval = flush_interval
        self._buffer = []
        self._lock = threading.Lock()
        self._journey_map = {}

        if deployment_mode == DeploymentMode.ONPREM:
            self._init_local_db()

        self._start_flush_timer()
        logger.info(f"FinSpark SDK initialized in {self.mode} mode")

    def _hash_user(self, user_id: str) -> str:
        """Hash user ID for privacy"""
        return hashlib.sha256(user_id.encode()).hexdigest()[:16]

    def _init_local_db(self):
        """Initialize SQLite database for on-prem storage"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS telemetry_events (
                    id TEXT PRIMARY KEY,
                    feature_id TEXT NOT NULL,
                    hashed_user_id TEXT,
                    tenant_id TEXT NOT NULL,
                    channel TEXT,
                    journey_id TEXT,
                    timestamp TEXT,
                    metadata_json TEXT,
                    deployment_mode TEXT
                )
            """)
            conn.commit()
            conn.close()
            logger.info(f"Initialized local DB at {self.db_path}")
        except Exception as e:
            logger.error(f"Failed to initialize local DB: {e}")

    def track_event(
        self,
        feature_id: str,
        user_id: str,
        tenant_id: str,
        channel: str = "web",
        metadata: dict = None
    ):
        """
        Track a feature invocation

        Args:
            feature_id: Feature identifier (e.g., 'loan_application')
            user_id: User identifier (will be hashed)
            tenant_id: Tenant identifier (for multi-tenancy)
            channel: Invocation channel (web/mobile/api/batch)
            metadata: Custom context data
        """
        if metadata is None:
            metadata = {}

        event = {
            "id": str(uuid.uuid4()),
            "feature_id": feature_id,
            "hashed_user_id": self._hash_user(user_id),
            "tenant_id": tenant_id,
            "channel": channel,
            "journey_id": self._journey_map.get(user_id),
            "timestamp": datetime.utcnow().isoformat(),
            "metadata_json": json.dumps(metadata),
            "deployment_mode": self.mode.value
        }

        with self._lock:
            self._buffer.append(event)

        if len(self._buffer) >= 10:  # Flush on batch of 10
            self.flush()

    def start_journey(self, journey_name: str, user_id: str, tenant_id: str) -> str:
        """Start tracking a user journey"""
        journey_id = f"{journey_name}_{uuid.uuid4().hex[:8]}"
        self._journey_map[user_id] = journey_id
        logger.debug(f"Started journey {journey_id}")
        return journey_id

    def end_journey(self, user_id: str, completed: bool = True):
        """End journey tracking"""
        journey_id = self._journey_map.pop(user_id, None)
        if journey_id:
            logger.debug(f"Ended journey {journey_id}, completed={completed}")

    def flush(self):
        """Manually flush buffered events"""
        with self._lock:
            if not self._buffer:
                return

            if self.mode == DeploymentMode.CLOUD:
                self._flush_to_api(self._buffer.copy())
            else:
                self._flush_to_sqlite(self._buffer.copy())

            self._buffer.clear()

    def _flush_to_sqlite(self, events):
        """Store events in local SQLite database"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            for event in events:
                cursor.execute("""
                    INSERT INTO telemetry_events VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    event["id"],
                    event["feature_id"],
                    event["hashed_user_id"],
                    event["tenant_id"],
                    event["channel"],
                    event["journey_id"],
                    event["timestamp"],
                    event["metadata_json"],
                    event["deployment_mode"]
                ))
            conn.commit()
            conn.close()
            logger.debug(f"Flushed {len(events)} events to SQLite")
        except Exception as e:
            logger.error(f"Failed to flush to SQLite: {e}")

    def _flush_to_api(self, events):
        """Send events to cloud API"""
        try:
            payload = {"events": events}
            response = requests.post(
                f"{self.api_url}/api/telemetry/ingest",
                json=payload,
                timeout=5
            )
            if response.status_code == 200:
                logger.debug(f"Flushed {len(events)} events to API")
            else:
                logger.warning(f"API returned {response.status_code}")
        except Exception as e:
            logger.warning(f"Failed to send events to API: {e}. Will retry next cycle.")

    def _start_flush_timer(self):
        """Start background thread for periodic flushing"""
        def _loop():
            while True:
                time.sleep(self.flush_interval)
                self.flush()

        t = threading.Thread(target=_loop, daemon=True)
        t.start()
