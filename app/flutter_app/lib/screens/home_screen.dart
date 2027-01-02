import 'package:flutter/material.dart';
import '../theme/azhar_theme.dart';

class HomeScreen extends StatelessWidget {
  final ValueChanged<int> onOpenTab;
  const HomeScreen({super.key, required this.onOpenTab});

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final accentText = isDark ? AzharColors.goldSoft : AzharColors.burgundy;

    final sections = [
      (icon: Icons.menu_book_outlined, title: 'الدراسة والكتب', subtitle: 'الكتب PDF والمواد', tab: 1),
      (icon: Icons.auto_awesome_outlined, title: 'المساعد الذكي', subtitle: 'شرح وتلخيص واختبارات', tab: 2),
      (icon: Icons.forum_outlined, title: 'المجتمع والخدمات', subtitle: 'المنشورات والمجموعات', tab: 3),
      (icon: Icons.person_outline, title: 'الإسلامي وحسابي', subtitle: 'ملفي والتقدم والإشعارات', tab: 4),
    ];

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                Container(
                  width: 44,
                  height: 44,
                  decoration: BoxDecoration(
                    color: AzharColors.burgundy.withValues(alpha: isDark ? 0.35 : 0.1),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Icon(Icons.campaign_outlined, color: accentText),
                ),
                const SizedBox(width: 12),
                const Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('المنشورات الحديثة للطلاب', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 15)),
                      SizedBox(height: 2),
                      Text('شارك سؤالك أو ملخصك مع طلاب الأزهر.', style: TextStyle(fontSize: 12)),
                    ],
                  ),
                ),
                FilledButton(
                  onPressed: () => onOpenTab(3),
                  style: FilledButton.styleFrom(backgroundColor: AzharColors.burgundy),
                  child: const Text('نشر وتصفح'),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 18),
        Text('أقسام المنصة', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800, color: accentText)),
        const SizedBox(height: 12),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: sections.length,
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            mainAxisSpacing: 12,
            crossAxisSpacing: 12,
            childAspectRatio: 1.08,
          ),
          itemBuilder: (context, i) {
            final item = sections[i];
            return InkWell(
              borderRadius: BorderRadius.circular(18),
              onTap: () => onOpenTab(item.tab),
              child: Card(
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Container(
                        width: 42,
                        height: 42,
                        decoration: BoxDecoration(
                          color: (isDark ? AzharColors.goldSoft : AzharColors.burgundy).withValues(alpha: 0.14),
                          borderRadius: BorderRadius.circular(12),
                        ),
                        child: Icon(item.icon, color: accentText, size: 22),
                      ),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(item.title, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14)),
                          const SizedBox(height: 4),
                          Text(item.subtitle, style: const TextStyle(fontSize: 12), maxLines: 2, overflow: TextOverflow.ellipsis),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            );
          },
        ),
        const SizedBox(height: 28),
        Center(
          child: Column(
            children: [
              const Text('منصة ابن الأزهر التعليمية · © 2027', style: TextStyle(fontSize: 12)),
              const SizedBox(height: 4),
              Text.rich(
                TextSpan(
                  style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                  children: [
                    TextSpan(text: 'رعد', style: TextStyle(color: isDark ? AzharColors.burgundyLight : AzharColors.burgundy, fontWeight: FontWeight.w800)),
                    const TextSpan(text: ' — فارس العَرب'),
                  ],
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
