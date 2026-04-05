import os
from sqlalchemy.orm import Session
from analytics import get_feature_adoption, get_kpi_summary, get_roi_scores

# Mock AI responses for hackathon (no actual API call required)
def answer_question(question: str, tenant_id: str, db: Session) -> dict:
    """Generate AI insights based on feature data"""
    try:
        kpi = get_kpi_summary(db, tenant_id)
        adoption = get_feature_adoption(db, tenant_id)
        unused = [f for f in adoption if f["licensed_but_unused"]]
        
        # Generate contextual answer based on question keywords
        question_lower = question.lower()
        
        if "unused" in question_lower or "zombie" in question_lower:
            answer = f"Found {len(unused)} unused licensed features: {', '.join([f['feature_id'] for f in unused])}. These represent potential cost optimization opportunities. Recommend conducting a feature audit to determine if these should be deprecated or re-prioritized."
        
        elif "adoption" in question_lower or "trend" in question_lower:
            top_3 = adoption[:3]
            answer = f"Your top 3 features are: {', '.join([f'{f[\"feature_id\"]} ({f[\"adoption_rate\"]:.1f}%)' for f in top_3])}. Core lending features show strong adoption ({kpi['avg_adoption_rate']:.1f}% average), indicating good platform engagement."
        
        elif "roil" in question_lower or "return" in question_lower or "value" in question_lower:
            roi = get_roi_scores(db, tenant_id)
            top_roi = roi[:1]
            if top_roi:
                answer = f"Best ROI feature is '{top_roi[0]['feature_id']}' with {top_roi[0]['invocation_count']} invocations. Focus product roadmap investments on high-value, high-adoption features."
            else:
                answer = "Insufficient data for ROI analysis."
        
        elif "executive" in question_lower or "summary" in question_lower or "overview" in question_lower:
            answer = f"Executive Summary: {kpi['total_features']} features tracked, {kpi['active_users_30d']} active users (30d). Avg adoption: {kpi['avg_adoption_rate']:.1f}%. {len(unused)} licensed but unused features identified. Recommendation: Prioritize top-adopting features and evaluate ROI of unused features."
        
        else:
            # Default response
            answer = f"Based on your data: {kpi['total_features']} total features, {kpi['active_users_30d']} active users. {len(unused)} features are unused. The platform shows {kpi['avg_adoption_rate']:.1f}% average adoption. Suggest focusing on high-value, core features and deprecating underutilized ones."
        
        return {"answer": answer}
    
    except Exception as e:
        return {"answer": f"Analysis error: {str(e)}. Please check your data."}


def generate_anomaly_explanation(feature_id: str, tenant_id: str,
                                  drop_pct: float, db: Session) -> str:
    """Generate explanation for anomaly (e.g., usage drop)"""
    try:
        adoption = get_feature_adoption(db, tenant_id)
        feature = next((f for f in adoption if f["feature_id"] == feature_id), None)
        
        if not feature:
            return f"Feature '{feature_id}' not found in data."
        
        if feature["licensed_but_unused"]:
            explanation = f"'{feature_id}' shows a {drop_pct:.0f}% drop, though usage is minimal. This feature may not be properly configured or valuable to users. Recommended action: Conduct UX audit or consider feature deprecation."
        elif feature["adoption_rate"] < 20:
            explanation = f"A {drop_pct:.0f}% drop in '{feature_id}' (currently at {feature['adoption_rate']:.1f}% adoption) suggests: 1) UI/UX issues, 2) Integration failures, or 3) Shifting user behavior. Recommended action: Review system logs for errors and conduct customer segment analysis."
        else:
            explanation = f"Significant {drop_pct:.0f}% drop in '{feature_id}' (previously at {feature['adoption_rate']:.1f}% adoption) may indicate: 1) Feature bug or downtime, 2) API integration issue, or 3) Process workflow change. Recommended action: Immediate investigation and hotfix if critical to core lending workflow."
        
        return explanation
    
    except Exception as e:
        return f"Error analyzing anomaly: {str(e)}"


def generate_weekly_digest(tenant_id: str, db: Session) -> str:
    """Generate a weekly summary digest"""
    try:
        kpi = get_kpi_summary(db, tenant_id)
        adoption = get_feature_adoption(db, tenant_id)
        unused = [f for f in adoption if f["licensed_but_unused"]]
        top_3 = adoption[:3]
        
        digest = f"""
        WEEKLY FEATURE INTELLIGENCE DIGEST

        📊 Key Metrics:
        - Total Features: {kpi['total_features']}
        - Active Users (30d): {kpi['active_users_30d']}
        - Average Adoption Rate: {kpi['avg_adoption_rate']:.1f}%
        - Unused Licensed Features: {len(unused)}

        ⭐ Top Performers:
        {chr(10).join([f"  • {f['feature_id']}: {f['invocation_count']} invocations ({f['adoption_rate']:.1f}%)" for f in top_3])}

        ⚠️  Action Items:
        - Monitor {len(unused)} underutilized features
        - Consider feature deprecation review
        - Optimize top-3 features for better UX

        Powered by FinSpark AI
        """
        return digest.strip()
    
    except Exception as e:
        return f"Digest generation error: {str(e)}"
