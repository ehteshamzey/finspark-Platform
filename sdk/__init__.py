"""FinSpark Telemetry SDK - Lightweight Feature Usage Tracker"""

__version__ = "1.0.0"
__author__ = "FinSpark Team"

from .telemetry_sdk import FeatureTelemetrySDK
from .taxonomy import FeatureTag, Channel, DeploymentMode, FEATURE_METADATA

__all__ = [
    "FeatureTelemetrySDK",
    "FeatureTag",
    "Channel",
    "DeploymentMode",
    "FEATURE_METADATA"
]
