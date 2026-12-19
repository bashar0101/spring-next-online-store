package com.mystore.dashboard.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

// "previous" = the same length of time just before, up to the same moment.
// On Thursday at 14:00, today is compared with Wednesday until 14:00, not with the whole Wednesday.
public record DashboardResponse(
        Totals current,
        Totals previous,
        List<Point> points,
        List<TopProduct> topProducts,
        RunningOut runningOut,   // null when there are not enough sales to say something
        long ordersToConfirm,
        long ordersToShip,
        long lowStock,
        long outOfStock
) {
    // sales = products only, without the delivery cost
    public record Totals(BigDecimal sales, int orders, BigDecimal averageOrder) {
    }

    // One bar of the chart: an hour (TODAY) or a day. sales is null for hours that are still to come.
    public record Point(Instant start, BigDecimal sales, BigDecimal previousSales) {
    }

    public record TopProduct(Long id, String name, Integer sizeMl, String imageUrl, long quantity, BigDecimal sales) {
    }

    public record RunningOut(Long id, String name, int stock, int daysLeft) {
    }
}
