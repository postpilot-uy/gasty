package com.gastos.controller;

import com.gastos.dto.report.AnnualReportResponse;
import com.gastos.dto.report.MonthlyReportResponse;
import com.gastos.security.UserPrincipal;
import com.gastos.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@Tag(name = "Reports", description = "Financial reports endpoints (Premium feature)")
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/monthly")
    @Operation(summary = "Get monthly financial report")
    public ResponseEntity<MonthlyReportResponse> getMonthlyReport(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year
    ) {
        LocalDate now = LocalDate.now();
        int targetMonth = month != null ? month : now.getMonthValue();
        int targetYear = year != null ? year : now.getYear();

        return ResponseEntity.ok(reportService.getMonthlyReport(principal.getId(), targetMonth, targetYear));
    }

    @GetMapping("/annual")
    @Operation(summary = "Get annual financial report")
    public ResponseEntity<AnnualReportResponse> getAnnualReport(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) Integer year
    ) {
        int targetYear = year != null ? year : LocalDate.now().getYear();

        return ResponseEntity.ok(reportService.getAnnualReport(principal.getId(), targetYear));
    }
}
