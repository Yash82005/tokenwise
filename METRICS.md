# TokenWise — Product Metrics

## 1. Product Goal

The primary goal of TokenWise is to help engineering teams understand their LLM spending and identify realistic cost optimization opportunities.

Metrics should measure whether users can successfully analyze workloads, understand recommendations, and return to use the product.

## 2. North Star Metric

**Weekly Workloads Analyzed**

This measures the number of unique workloads analyzed by users each week.

It is a useful initial metric because it reflects actual use of the core product rather than simply measuring website visits.

## 3. Activation Metrics

Track:

- Landing page visitors.
- Users who create their first workload.
- Users who complete their first cost analysis.
- Time taken to complete the first analysis.
- Percentage of AI-generated workload drafts reviewed and saved.

The activation funnel should help identify where users abandon the workflow.

## 4. Engagement and Retention

Track:

- Workloads analyzed per active user.
- Weekly active users.
- Users returning within 7 and 30 days.
- Number of optimization comparisons viewed.
- Reports generated or shared, once report sharing is implemented.

These metrics can indicate whether TokenWise provides recurring value.

## 5. Business Metrics

Potential future business metrics include:

- Qualified leads generated.
- Lead-to-demo conversion rate.
- Free-to-paid conversion rate.
- Monthly recurring revenue.
- Customer acquisition cost.
- Monthly churn.
- Contribution margin.

These should be measured only after the relevant signup, billing, and analytics infrastructure exists.

## 6. Recommendation Quality

Cost savings alone are not enough to measure recommendation quality.

Additional measurements should include:

- Percentage of recommendations meeting the configured quality tier.
- Accuracy of displayed provider pricing.
- Difference between estimated and actual monthly costs.
- Percentage of recommendations accepted by users.
- User feedback on recommendation usefulness.

## 7. Instrumentation Plan

A future analytics implementation should capture events such as:

- `workload_created`
- `ai_intake_submitted`
- `ai_intake_reviewed`
- `analysis_completed`
- `alternative_viewed`
- `report_shared`
- `lead_submitted`

Events should avoid collecting sensitive workload descriptions or API credentials.

## 8. Current Measurement Limitations

The current MVP does not yet have production analytics, user accounts, billing, or a persistent backend.

Therefore, no real user acquisition, retention, revenue, conversion, or customer savings figures are claimed here. The metrics above define what should be measured after instrumentation is implemented.