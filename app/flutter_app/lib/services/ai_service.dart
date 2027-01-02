import 'dart:async';
import 'dart:convert';
import 'package:http/http.dart' as http;
import 'supabase_service.dart';

class AiCitation {
  final String bookTitle;
  final int pageNumber;
  final String excerpt;

  AiCitation({required this.bookTitle, required this.pageNumber, required this.excerpt});

  factory AiCitation.fromJson(Map<String, dynamic> json) => AiCitation(
        bookTitle: json['book_title']?.toString() ?? 'كتاب أزهري',
        pageNumber: (json['page_number'] as num?)?.toInt() ?? 0,
        excerpt: json['excerpt']?.toString() ?? '',
      );
}

class AiResponse {
  final String conversationId;
  final String reply;
  final String provider;
  final String model;
  final List<AiCitation> citations;

  AiResponse({
    required this.conversationId,
    required this.reply,
    required this.provider,
    required this.model,
    required this.citations,
  });
}

class AiService {
  static const Map<String, String> modes = {
    'chat': 'وضع المحادثة',
    'explain': 'وضع الشرح',
    'summarize': 'وضع التلخيص',
    'exam': 'وضع الامتحان',
    'solve': 'وضع حل الأسئلة',
    'research': 'وضع البحث العلمي',
    'review': 'وضع المراجعة',
    'plan': 'وضع تنظيم الوقت',
    'analyze_file': 'وضع تحليل الملفات',
  };

  static const Map<String, String> tools = {
    'summarizer': 'ملخص ذكي',
    'quiz_generator': 'مولد اختبارات',
    'answer_grader': 'مصحح إجابات',
    'pdf_analyzer': 'محلل PDF',
    'flashcards': 'بطاقات مراجعة',
    'mindmap': 'خريطة ذهنية',
    'research_writer': 'مساعد بحث',
    'image_explainer': 'شرح صورة',
    'study_planner': 'خطة مذاكرة',
    'semantic_search': 'بحث في الكتب',
  };

  Future<AiResponse> ask({
    required String message,
    String mode = 'chat',
    String? tool,
    String? conversationId,
    String? subject,
    String dialect = 'mixed',
    List<Map<String, String>> attachments = const [],
  }) async {
    final session = SupabaseService.instance.client.auth.currentSession;
    if (session == null) {
      throw Exception('سجّل دخولك أولًا من تبويب ملفي لاستخدام مساعد ابن الأزهر الذكي.');
    }

    final uri = Uri.parse('${SupabaseConfig.url}/functions/v1/hyper-endpoint');
    http.Response res;
    try {
      res = await http
          .post(
            uri,
            headers: {
              'Content-Type': 'application/json',
              'apikey': SupabaseConfig.anonKey,
              'Authorization': 'Bearer ${session.accessToken}',
            },
            body: jsonEncode({
              'conversation_id': conversationId,
              'mode': mode,
              'tool': tool,
              'subject': subject,
              'dialect': dialect,
              'message': message,
              'attachments': attachments,
              'use_rag': true,
            }),
          )
          .timeout(const Duration(seconds: 45));
    } on TimeoutException {
      throw Exception('انتهى وقت الاتصال بالمساعد الذكي، جرّب تاني.');
    } catch (_) {
      throw Exception('تأكد من الاتصال بالإنترنت وحاول مرة أخرى.');
    }

    Map<String, dynamic> data;
    try {
      data = jsonDecode(utf8.decode(res.bodyBytes)) as Map<String, dynamic>;
    } catch (_) {
      throw Exception('وصل رد غير متوقع من الخادم (${res.statusCode}).');
    }

    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw Exception(data['error']?.toString() ?? 'تعذّر الاتصال بالمساعد الذكي.');
    }

    final rawCitations = (data['citations'] as List?) ?? [];
    return AiResponse(
      conversationId: data['conversation_id']?.toString() ?? '',
      reply: data['reply']?.toString() ?? '',
      provider: data['provider']?.toString() ?? '',
      model: data['model']?.toString() ?? '',
      citations: rawCitations
          .map((e) => AiCitation.fromJson(Map<String, dynamic>.from(e as Map)))
          .toList(),
    );
  }
}
