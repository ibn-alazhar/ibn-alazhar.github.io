import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'theme/azhar_theme.dart';
import 'services/supabase_service.dart';
import 'screens/home_screen.dart';
import 'screens/books_screen.dart';
import 'screens/ai_screen.dart';
import 'screens/community_screen.dart';
import 'screens/profile_screen.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await SupabaseService.instance.init();
  final prefs = await SharedPreferences.getInstance();
  final isDark = prefs.getBool('ia_dark_mode') ?? false;
  final lastTab = prefs.getInt('ia_last_tab') ?? 0;
  runApp(IbnAlAzharApp(initialDark: isDark, initialTab: lastTab));
}

class IbnAlAzharApp extends StatefulWidget {
  final bool initialDark;
  final int initialTab;
  const IbnAlAzharApp({super.key, required this.initialDark, required this.initialTab});

  @override
  State<IbnAlAzharApp> createState() => _IbnAlAzharAppState();
}

class _IbnAlAzharAppState extends State<IbnAlAzharApp> {
  late bool _isDark = widget.initialDark;

  Future<void> _toggleTheme() async {
    setState(() => _isDark = !_isDark);
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool('ia_dark_mode', _isDark);
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'ابن الأزهر',
      debugShowCheckedModeBanner: false,
      locale: const Locale('ar', 'EG'),
      supportedLocales: const [Locale('ar', 'EG'), Locale('ar')],
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      theme: AzharTheme.light(),
      darkTheme: AzharTheme.dark(),
      themeMode: _isDark ? ThemeMode.dark : ThemeMode.light,
      home: MainShell(
        initialTab: widget.initialTab,
        isDark: _isDark,
        onToggleTheme: _toggleTheme,
      ),
    );
  }
}

class MainShell extends StatefulWidget {
  final int initialTab;
  final bool isDark;
  final VoidCallback onToggleTheme;

  const MainShell({
    super.key,
    required this.initialTab,
    required this.isDark,
    required this.onToggleTheme,
  });

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  late int _index = widget.initialTab.clamp(0, 4);

  Future<void> _selectTab(int idx) async {
    setState(() => _index = idx);
    final prefs = await SharedPreferences.getInstance();
    await prefs.setInt('ia_last_tab', idx);
  }

  @override
  Widget build(BuildContext context) {
    final pages = [
      HomeScreen(onOpenTab: _selectTab),
      const BooksScreen(),
      const AiScreen(),
      const CommunityScreen(),
      const ProfileScreen(),
    ];

    return PopScope(
      canPop: _index == 0,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop && _index != 0) _selectTab(0);
      },
      child: Scaffold(
        appBar: AppBar(
          title: const Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('ابن الأزهر', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
              Text('منصة طلاب الأزهر', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w500)),
            ],
          ),
          actions: [
            IconButton(
              tooltip: 'تبديل المظهر',
              onPressed: widget.onToggleTheme,
              icon: Icon(widget.isDark ? Icons.light_mode_outlined : Icons.dark_mode_outlined),
            ),
            IconButton(
              tooltip: 'ملفي والإدارة',
              onPressed: () => _selectTab(4),
              icon: const Icon(Icons.notifications_outlined),
            ),
          ],
        ),
        body: SafeArea(child: IndexedStack(index: _index, children: pages)),
        bottomNavigationBar: NavigationBar(
          selectedIndex: _index,
          onDestinationSelected: _selectTab,
          destinations: const [
            NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home), label: 'الرئيسية'),
            NavigationDestination(icon: Icon(Icons.menu_book_outlined), selectedIcon: Icon(Icons.menu_book), label: 'الكتب'),
            NavigationDestination(icon: Icon(Icons.auto_awesome_outlined), selectedIcon: Icon(Icons.auto_awesome), label: 'المساعد'),
            NavigationDestination(icon: Icon(Icons.forum_outlined), selectedIcon: Icon(Icons.forum), label: 'المجتمع'),
            NavigationDestination(icon: Icon(Icons.person_outline), selectedIcon: Icon(Icons.person), label: 'ملفي'),
          ],
        ),
      ),
    );
  }
}
