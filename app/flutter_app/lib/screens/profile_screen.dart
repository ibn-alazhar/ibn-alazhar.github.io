import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:url_launcher/url_launcher.dart';
import '../services/supabase_service.dart';
import '../theme/azhar_theme.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  bool _busy = false;
  bool _isError = false;
  String? _status;

  Future<void> _openAdminPanel() async {
    final uri = Uri.parse('https://ibn-alazhar.github.io/admin.html');
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  String _friendlyError(Object e) {
    final msg = e is AuthException ? e.message : e.toString();
    final low = msg.toLowerCase();
    if (low.contains('already registered') || low.contains('user already exists')) {
      return 'البريد الإلكتروني ده مسجّل قبل كده — دوس «تسجيل الدخول».';
    }
    if (low.contains('invalid login')) {
      return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
    }
    if (low.contains('email not confirmed')) {
      return 'الحساب اتعمل بس محتاج تفتح إيميلك وتدوس رابط التأكيد الأول.';
    }
    if (low.contains('rate limit')) {
      return 'محاولات كتير ورا بعض — استنى دقيقة وجرّب تاني.';
    }
    if (low.contains('invalid') && low.contains('email')) {
      return 'اكتب بريد إلكتروني صحيح (مثال: name@gmail.com).';
    }
    return 'حصل خطأ: $msg';
  }

  Future<void> _signInOrUp(bool isSignUp) async {
    final email = _emailCtrl.text.trim();
    final pass = _passCtrl.text;
    final name = _nameCtrl.text.trim();

    if (email.isEmpty || !email.contains('@')) {
      setState(() {
        _isError = true;
        _status = 'اكتب بريد إلكتروني صحيح الأول.';
      });
      return;
    }
    if (pass.length < 6) {
      setState(() {
        _isError = true;
        _status = 'كلمة المرور لازم تكون 6 حروف أو أرقام على الأقل.';
      });
      return;
    }

    setState(() {
      _busy = true;
      _status = null;
      _isError = false;
    });

    try {
      final auth = SupabaseService.instance.client.auth;
      if (isSignUp) {
        final res = await auth.signUp(
          email: email,
          password: pass,
          data: name.isNotEmpty ? {'full_name': name} : null,
        );
        if (res.session == null) {
          _isError = false;
          _status = 'تم إنشاء الحساب! افتح بريدك الإلكتروني (أو Spam) ودوس رابط التأكيد، وبعدها ارجع سجّل الدخول.';
        } else {
          _isError = false;
          _status = 'تم إنشاء الحساب وتسجيل الدخول بنجاح!';
        }
      } else {
        await auth.signInWithPassword(email: email, password: pass);
      }
      if (mounted) setState(() {});
    } catch (e) {
      if (mounted) {
        setState(() {
          _isError = true;
          _status = _friendlyError(e);
        });
      }
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _passCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final user = SupabaseService.instance.currentUser;
    if (user == null) {
      return ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Center(
            child: ClipRRect(
              borderRadius: BorderRadius.circular(20),
              child: Image.asset('assets/icon.png', width: 76, height: 76, fit: BoxFit.cover),
            ),
          ),
          const SizedBox(height: 12),
          const Text(
            'حساب الطالب — ابن الأزهر',
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
          ),
          const SizedBox(height: 16),
          TextField(
            controller: _nameCtrl,
            decoration: const InputDecoration(
              labelText: 'الاسم الكامل (عند إنشاء حساب جديد)',
              border: OutlineInputBorder(),
              prefixIcon: Icon(Icons.badge_outlined),
            ),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _emailCtrl,
            keyboardType: TextInputType.emailAddress,
            decoration: const InputDecoration(
              labelText: 'البريد الإلكتروني',
              border: OutlineInputBorder(),
              prefixIcon: Icon(Icons.email_outlined),
            ),
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _passCtrl,
            obscureText: true,
            decoration: const InputDecoration(
              labelText: 'كلمة المرور (6 حروف أو أكثر)',
              border: OutlineInputBorder(),
              prefixIcon: Icon(Icons.lock_outline),
            ),
          ),
          if (_status != null) ...[
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: (_isError ? Colors.red : Colors.green).withValues(alpha: 0.12),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: (_isError ? Colors.red : Colors.green).withValues(alpha: 0.4)),
              ),
              child: Text(
                _status!,
                style: TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                  color: _isError ? Colors.red.shade700 : Colors.green.shade800,
                ),
              ),
            ),
          ],
          const SizedBox(height: 16),
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: AzharColors.burgundy, minimumSize: const Size.fromHeight(48)),
            onPressed: _busy ? null : () => _signInOrUp(false),
            child: _busy
                ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                : const Text('تسجيل الدخول'),
          ),
          const SizedBox(height: 8),
          OutlinedButton(
            style: OutlinedButton.styleFrom(minimumSize: const Size.fromHeight(48)),
            onPressed: _busy ? null : () => _signInOrUp(true),
            child: const Text('إنشاء حساب جديد'),
          ),
          const SizedBox(height: 22),
          Card(
            child: ListTile(
              leading: const Icon(Icons.admin_panel_settings_outlined, color: AzharColors.burgundy),
              title: const Text('لوحة الإدارة والتحكم', style: TextStyle(fontWeight: FontWeight.w700)),
              subtitle: const Text('إدارة الكتب والأقسام والمنشورات'),
              trailing: const Icon(Icons.open_in_new),
              onTap: _openAdminPanel,
            ),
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
                leading: ClipRRect(
                  borderRadius: BorderRadius.circular(12),
                  child: Image.asset('assets/icon.png', width: 44, height: 44, fit: BoxFit.cover),
                ),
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
            const SizedBox(height: 12),
            Card(
              child: ListTile(
                leading: const Icon(Icons.admin_panel_settings_outlined, color: AzharColors.burgundy),
                title: const Text('لوحة الإدارة والتحكم', style: TextStyle(fontWeight: FontWeight.w700)),
                subtitle: const Text('فتح admin.html لإدارة المنصة'),
                trailing: const Icon(Icons.open_in_new),
                onTap: _openAdminPanel,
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
