import 'math.dart';
import 'risk.dart';

class BacktestResult {
  const BacktestResult({
    required this.equity,
    required this.buyHold,
    required this.totalReturn,
    required this.buyHoldReturn,
    required this.maxDrawdown,
    required this.sharpe,
    required this.winRate,
    required this.trades,
    required this.periodsInMarket,
  });
  final List<double> equity;
  final List<double> buyHold;
  final double totalReturn;
  final double buyHoldReturn;
  final double maxDrawdown;
  final double sharpe;
  final double winRate;
  final int trades;
  final int periodsInMarket;
}

double? _windowMean(List<double> prices, int end, int window) {
  if (end + 1 < window || window < 1) return null;
  var sum = 0.0;
  for (var i = end - window + 1; i <= end; i++) {
    sum += prices[i];
  }
  return sum / window;
}

BacktestResult backtestMovingAverage(
  List<double> prices,
  int fast,
  int slow, {
  double periodsPerYear = 12,
}) {
  final equity = <double>[1];
  final buyHold = <double>[1];
  final strategyReturns = <double>[];
  var previous = 0;
  var trades = 0;
  var wins = 0;
  var periodsInMarket = 0;

  for (var t = 1; t < prices.length; t++) {
    final previousPrice = prices[t - 1];
    final change = previousPrice == 0 ? 0.0 : prices[t] / previousPrice - 1;
    final fastMean = _windowMean(prices, t - 1, fast);
    final slowMean = _windowMean(prices, t - 1, slow);
    final position = fastMean != null && slowMean != null && fastMean > slowMean ? 1 : 0;
    if (previous == 0 && position == 1) trades += 1;
    if (previous == 1) {
      periodsInMarket += 1;
      if (change > 0) wins += 1;
    }
    final earned = previous * change;
    strategyReturns.add(earned);
    equity.add(equity.last * (1 + earned));
    buyHold.add(buyHold.last * (1 + change));
    previous = position;
  }

  return BacktestResult(
    equity: equity,
    buyHold: buyHold,
    totalReturn: equity.last - 1,
    buyHoldReturn: buyHold.last - 1,
    maxDrawdown: maxDrawdown(equity),
    sharpe: sharpeRatio(strategyReturns, periodsPerYear),
    winRate: periodsInMarket == 0 ? 0 : wins / periodsInMarket,
    trades: trades,
    periodsInMarket: periodsInMarket,
  );
}
