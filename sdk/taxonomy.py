from enum import Enum

class FeatureTag(str, Enum):
    LOAN_APPLICATION = "loan_application"
    CREDIT_BUREAU_CHECK = "credit_bureau_check"
    KYC_VERIFICATION = "kyc_verification"
    DOCUMENT_UPLOAD = "document_upload"
    REPAYMENT_SCHEDULE = "repayment_schedule"
    COLLECTIONS_MODULE = "collections_module"
    REPORTING_DASHBOARD = "reporting_dashboard"
    BULK_DISBURSEMENT = "bulk_disbursement"
    API_GATEWAY = "api_gateway"
    MOBILE_CHECKOUT = "mobile_checkout"

class Channel(str, Enum):
    WEB = "web"
    MOBILE = "mobile"
    API = "api"
    BATCH = "batch"

class DeploymentMode(str, Enum):
    CLOUD = "cloud"
    ONPREM = "onprem"

FEATURE_METADATA = {
    FeatureTag.LOAN_APPLICATION:    {"module": "Lending Core",    "business_value": 10},
    FeatureTag.CREDIT_BUREAU_CHECK: {"module": "Risk Engine",     "business_value": 9},
    FeatureTag.KYC_VERIFICATION:    {"module": "Compliance",      "business_value": 8},
    FeatureTag.DOCUMENT_UPLOAD:     {"module": "Lending Core",    "business_value": 6},
    FeatureTag.REPAYMENT_SCHEDULE:  {"module": "Servicing",       "business_value": 7},
    FeatureTag.COLLECTIONS_MODULE:  {"module": "Collections",     "business_value": 5},
    FeatureTag.REPORTING_DASHBOARD: {"module": "Analytics",       "business_value": 6},
    FeatureTag.BULK_DISBURSEMENT:   {"module": "Operations",      "business_value": 8},
    FeatureTag.API_GATEWAY:         {"module": "Infrastructure",  "business_value": 7},
    FeatureTag.MOBILE_CHECKOUT:     {"module": "Mobile",          "business_value": 6},
}
