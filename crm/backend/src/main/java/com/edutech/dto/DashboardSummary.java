package com.edutech.dto;

import java.math.BigDecimal;
import java.util.Map;

public record DashboardSummary(
        long totalCompanies,
        long totalContacts,
        long totalLeads,
        long totalOpportunities,
        Map<String, Long> leadsByStatus,
        Map<String, BigDecimal> pipelineByStage,
        BigDecimal openPipelineValue,
        BigDecimal weightedPipelineValue,
        BigDecimal wonValue,
        long upcomingActivities,
        long overdueActivities,
        long completedActivities) {
}
