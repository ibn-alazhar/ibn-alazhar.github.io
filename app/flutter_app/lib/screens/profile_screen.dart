import 'package:flutter/material.dart';
import '../services/supabase_service.dart';
import '../theme/azhar_theme.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  bool _busy = false;
  String? _status;

  Future<void> _signInOrUp(bool isSignUp) async {
    setState(() {
      _busy = true;
      _status = null;
    });
    try {
      final auth = SupabaseService.instance.client.auth;
      if (isSignUp) {
        await auth.signUp(email: _emailCtrl.text.trim(), password: _passCtrl.text);
        _status = 'تم إنشاء الحساب بنجاح، يمكنك تسجيل الدخول الآن.';
      } else {
        await auth.signInWithPassword(email: _emailCtrl.text.trim(), password: _passCtrl.text);
      }
      if (mounted) setState(() {});
    } catch (e) {
      _status = e.toString();
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final user = SupabaseService.instance.currentUser;
    if (user == null) {
      return ListView(
        padding: const EdgeInsets.all(20),
        children: [
          const Icon(Icons.account_circle_outlined, size: 64, color: AzharColors.burgundy),
          const SizedBox(height: 12),
          const Text('حساب الطالب — ابن الأزهر', textAlign: TextAlign.center, style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800)),
          const SizedBox(height: 16),
          TextField(controller: _emailCtrl, keyboardType: TextInputType.emailAddress, decoration: const InputDecoration(labelText: 'البريد الإلكتروني', border: OutlineInputBorder())),
          const SizedBox(height: 12),
          TextField(controller: _passCtrl, obscureText: true, decoration: const InputDecoration(labelText: 'كلمة المرور', border: OutlineInputBorder())),
          if (_status != null) ...[
            const SizedBox(height: 10),
            Text(_status!, style: const TextStyle(fontSize: 12, color: AzharColors.burgundy)),
          ],
          const SizedBox(height: 16),
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: AzharColors.burgundy, minimumSize: const Size.fromHeight(48)),
            onPressed: _busy ? null : () => _signInOrUp(false),
            child: const Text('تسجيل الدخول'),
          ),
          const SizedBox(height: 8),
          OutlinedButton(
            style: OutlinedButton.styleFrom(minimumSize: const Size.fromHeight(48)),
            onPressed: _busy ? null : () => _signInOrUp(true),
            child: const Text('إنشاء حساب جديد'),
          ),
        ],
      );
    }

    return FutureBuilder<Map<String, dynamic>?>(
      future: SupabaseService.instance.fetchMyProfile(),
      builder: (context, snap) {
        final p = snap.data;
        return ListView(
          padding: const EdgeInsets.all(20),
          children: [
            Card(
              child: ListTile(
                leading: const CircleAvatar(backgroundColor: AzharColors.burgundy, child: Icon(Icons.person, color: Colors.white)),
                title: Text(p?['full_name']?.toString() ?? user.email ?? 'طالب', style: const TextStyle(fontWeight: FontWeight.w800)),
                subtitle: Text('${p?['faculty'] ?? 'كلية اللغة العربية'} · الفرقة ${p?['academic_year'] ?? 1}'),
              ),
            ),
            const SizedBox(height: 12),
            Card(
              child: ListTile(
                leading: const Icon(Icons.shield_outlined, color: AzharColors.gold),
                title: const Text('الدور داخل المنصة'),
                trailing: Text(p?['role']?.toString() ?? 'student', style: const TextStyle(fontWeight: FontWeight.w700)),
              ),
            ),
            const SizedBox(height: 20),
            OutlinedButton.icon(
              onPressed: () async {
                await SupabaseService.instance.client.auth.signOut();
                if (mounted) setState(() {});
              },
              icon: const Icon(Icons.logout),
              label: const Text('تسجيل الخروج'),
            ),
          ],
        );
      },
    );
  }
}
