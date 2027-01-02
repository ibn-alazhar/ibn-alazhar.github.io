import 'package:flutter/material.dart';

class AzharColors {
  static const burgundy = Color(0xFF5B1A2A);
  static const burgundyLight = Color(0xFFC94A67);
  static const gold = Color(0xFFB89143);
  static const goldSoft = Color(0xFFD9B56C);
  static const ivoryBg = Color(0xFFF8F4EE);
  static const obsidianBg = Color(0xFF0D0A0C);
  static const obsidianCard = Color(0xFF171215);
  static const textDark = Color(0xFF1E1719);
  static const textMutedLight = Color(0xFF5E5356);
  static const textMutedDark = Color(0xFFC2B7BA);
}

class AzharTheme {
  static ThemeData light() {
    final scheme = ColorScheme.fromSeed(
      seedColor: AzharColors.burgundy,
      brightness: Brightness.light,
      primary: AzharColors.burgundy,
      secondary: AzharColors.gold,
      surface: Colors.white,
    );
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: AzharColors.ivoryBg,
      appBarTheme: const AppBarTheme(
        backgroundColor: Colors.white,
        foregroundColor: AzharColors.textDark,
        elevation: 0,
        centerTitle: false,
      ),
      cardTheme: CardThemeData(
        color: Colors.white,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: BorderSide(color: AzharColors.gold.withValues(alpha: 0.22)),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: Colors.white,
        indicatorColor: AzharColors.burgundy.withValues(alpha: 0.12),
        labelTextStyle: WidgetStateProperty.resolveWith((states) {
          final active = states.contains(WidgetState.selected);
          return TextStyle(
            fontSize: 11,
            fontWeight: active ? FontWeight.w700 : FontWeight.w500,
            color: active ? AzharColors.burgundy : AzharColors.textMutedLight,
          );
        }),
      ),
    );
  }

  static ThemeData dark() {
    final scheme = ColorScheme.fromSeed(
      seedColor: AzharColors.burgundyLight,
      brightness: Brightness.dark,
      primary: AzharColors.burgundyLight,
      secondary: AzharColors.goldSoft,
      surface: AzharColors.obsidianCard,
    );
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: AzharColors.obsidianBg,
      appBarTheme: const AppBarTheme(
        backgroundColor: AzharColors.obsidianCard,
        foregroundColor: Colors.white,
        elevation: 0,
        centerTitle: false,
      ),
      cardTheme: CardThemeData(
        color: AzharColors.obsidianCard,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: BorderSide(color: AzharColors.goldSoft.withValues(alpha: 0.18)),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: AzharColors.obsidianCard,
        indicatorColor: AzharColors.burgundyLight.withValues(alpha: 0.22),
        labelTextStyle: WidgetStateProperty.resolveWith((states) {
          final active = states.contains(WidgetState.selected);
          return TextStyle(
            fontSize: 11,
            fontWeight: active ? FontWeight.w700 : FontWeight.w500,
            color: active ? AzharColors.goldSoft : AzharColors.textMutedDark,
          );
        }),
      ),
    );
  }
}
