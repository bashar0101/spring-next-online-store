package com.mystore.dashboard;

import com.mystore.config.AppProperties;
import com.mystore.dashboard.dto.DashboardResponse;
import com.mystore.dashboard.dto.DashboardResponse.Point;
import com.mystore.dashboard.dto.DashboardResponse.RunningOut;
import com.mystore.dashboard.dto.DashboardResponse.TopProduct;
import com.mystore.dashboard.dto.DashboardResponse.Totals;
import com.mystore.order.OrderRepository;
import com.mystore.order.OrderStatus;
import com.mystore.order.ProductSales;
import com.mystore.order.Sale;
import com.mystore.product.Product;
import com.mystore.product.ProductRepository;
import com.mystore.product.StockFilter;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private static final int TOP_PRODUCTS = 5;
    private static final int FORECAST_DAYS = 30;

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final Clock clock;
    private final ZoneId zone;

    public DashboardService(OrderRepository orderRepository, ProductRepository productRepository,
                            Clock clock, AppProperties properties) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.clock = clock;
        this.zone = properties.timeZone();
    }

    @Transactional(readOnly = true)
    public DashboardResponse load(Period period) {
        ZonedDateTime now = ZonedDateTime.now(clock).withZoneSameInstant(zone);
        // "Today" starts at midnight in the shop's city, not at midnight UTC
        ZonedDateTime start = now.toLocalDate().minusDays(period.days() - 1L).atStartOfDay(zone);
        ZonedDateTime previousStart = start.minusDays(period.days());
        Instant previousNow = now.minusDays(period.days()).toInstant();

        List<Sale> sales = orderRepository.findSales(start.toInstant(), now.toInstant());
        List<Sale> previousSales = orderRepository.findSales(previousStart.toInstant(), start.toInstant());

        return new DashboardResponse(
                totals(sales),
                totals(previousSales.stream().filter(sale -> sale.createdAt().isBefore(previousNow)).toList()),
                points(period, start, previousStart, now, sales, previousSales),
                topProducts(start.toInstant(), now.toInstant()),
                runningOut(now),
                orderRepository.countByStatus(OrderStatus.PENDING),
                orderRepository.countByStatus(OrderStatus.CONFIRMED),
                productRepository.countWithStock(StockFilter.LOW),
                productRepository.countWithStock(StockFilter.OUT));
    }

    private static Totals totals(List<Sale> sales) {
        BigDecimal sum = sum(sales);
        BigDecimal average = sales.isEmpty()
                ? BigDecimal.ZERO
                : sum.divide(BigDecimal.valueOf(sales.size()), 2, RoundingMode.HALF_UP);
        return new Totals(sum, sales.size(), average);
    }

    private static List<Point> points(Period period, ZonedDateTime start, ZonedDateTime previousStart,
                                      ZonedDateTime now, List<Sale> sales, List<Sale> previousSales) {
        ChronoUnit unit = period == Period.TODAY ? ChronoUnit.HOURS : ChronoUnit.DAYS;
        int count = period == Period.TODAY ? 24 : period.days();
        List<Point> points = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            ZonedDateTime from = start.plus(i, unit);
            BigDecimal amount = from.isAfter(now) ? null : sumBetween(sales, from, from.plus(1, unit));
            ZonedDateTime previousFrom = previousStart.plus(i, unit);
            points.add(new Point(from.toInstant(), amount,
                    sumBetween(previousSales, previousFrom, previousFrom.plus(1, unit))));
        }
        return points;
    }

    private static BigDecimal sumBetween(List<Sale> sales, ZonedDateTime from, ZonedDateTime to) {
        return sum(sales.stream()
                .filter(sale -> !sale.createdAt().isBefore(from.toInstant()) && sale.createdAt().isBefore(to.toInstant()))
                .toList());
    }

    private static BigDecimal sum(List<Sale> sales) {
        return sales.stream().map(Sale::amount).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private List<TopProduct> topProducts(Instant from, Instant to) {
        List<ProductSales> best = orderRepository.findProductSales(from, to).stream().limit(TOP_PRODUCTS).toList();
        Map<Long, Product> products = productRepository
                .findAllById(best.stream().map(ProductSales::productId).toList()).stream()
                .collect(Collectors.toMap(Product::getId, Function.identity()));
        return best.stream().map(sales -> {
            Product product = products.get(sales.productId());
            String imageUrl = product.getImages().isEmpty() ? null : product.getImages().get(0).getUrl();
            return new TopProduct(product.getId(), product.getName(), product.getSizeMl(), imageUrl,
                    sales.quantity(), sales.amount());
        }).toList();
    }

    // Simple forecast: if it keeps selling like in the last 30 days, which perfume is gone first?
    private RunningOut runningOut(ZonedDateTime now) {
        Map<Long, Long> soldById = orderRepository
                .findProductSales(now.minusDays(FORECAST_DAYS).toInstant(), now.toInstant()).stream()
                .collect(Collectors.toMap(ProductSales::productId, ProductSales::quantity));
        return productRepository.findAllById(soldById.keySet()).stream()
                .filter(product -> product.isActive() && product.getStock() > 0)
                .map(product -> new RunningOut(product.getId(), product.fullName(), product.getStock(),
                        (int) (product.getStock() * (long) FORECAST_DAYS / soldById.get(product.getId()))))
                .filter(forecast -> forecast.daysLeft() <= FORECAST_DAYS)
                .min(Comparator.comparingInt(RunningOut::daysLeft))
                .orElse(null);
    }
}
