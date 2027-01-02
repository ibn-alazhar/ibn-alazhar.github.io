import 'package:supabase_flutter/supabase_flutter.dart';

class SupabaseConfig {
  static const String url = String.fromEnvironment(
    'SUPABASE_URL',
    defaultValue: 'https://yvevhugdaarzgfrshhue.supabase.co',
  );
  // Public publishable key ONLY — never place service_role or AI keys in the client.
  static const String anonKey = String.fromEnvironment(
    'SUPABASE_ANON_KEY',
    defaultValue: 'sb_publishable_SYQFWFmrBffOGsOYQgv2HA_HePL-YU3',
  );
}

class SupabaseService {
  SupabaseService._();
  static final SupabaseService instance = SupabaseService._();

  SupabaseClient get client => Supabase.instance.client;
  User? get currentUser => client.auth.currentUser;
  bool get isSignedIn => currentUser != null;

  Future<void> init() async {
    await Supabase.initialize(
      url: SupabaseConfig.url,
      anonKey: SupabaseConfig.anonKey,
    );
  }

  Future<List<Map<String, dynamic>>> fetchBooks({int? year}) async {
    var query = client
        .from('books')
        .select('id, title, author, academic_year, page_count, public_url, storage_path, allow_offline')
        .eq('is_published', true);
    if (year != null) {
      query = query.eq('academic_year', year);
    }
    final res = await query.order('created_at', ascending: false);
    return List<Map<String, dynamic>>.from(res);
  }

  Future<List<Map<String, dynamic>>> fetchPosts() async {
    final res = await client
        .from('community_posts')
        .select('id, title, body, category, likes_count, comments_count, created_at, profiles(full_name, nickname)')
        .eq('status', 'published')
        .order('is_pinned', ascending: false)
        .order('created_at', ascending: false)
        .limit(40);
    return List<Map<String, dynamic>>.from(res);
  }

  Future<void> createPost({
    required String body,
    String? title,
    String category = 'عام',
  }) async {
    final uid = currentUser?.id;
    if (uid == null) throw StateError('يجب تسجيل الدخول أولًا.');
    await client.from('community_posts').insert({
      'author_id': uid,
      'title': (title != null && title.isNotEmpty) ? title : null,
      'body': body,
      'category': category,
    });
  }

  Future<Map<String, dynamic>?> fetchMyProfile() async {
    final uid = currentUser?.id;
    if (uid == null) return null;
    final res = await client.from('profiles').select('*').eq('id', uid).maybeSingle();
    return res;
  }

  String publicPdfUrl(String storagePath, String? savedUrl) {
    if (savedUrl != null && savedUrl.trim().startsWith('http')) return savedUrl.trim();
    if (storagePath.trim().isEmpty) return '';
    return client.storage.from('pdfs').getPublicUrl(storagePath.trim());
  }
}
