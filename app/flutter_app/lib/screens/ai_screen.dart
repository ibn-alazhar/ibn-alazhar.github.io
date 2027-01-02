import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../services/ai_service.dart';
import '../theme/azhar_theme.dart';

class AiScreen extends StatefulWidget {
  const AiScreen({super.key});

  @override
  State<AiScreen> createState() => _AiScreenState();
}

class _AiScreenState extends State<AiScreen> {
  final _ai = AiService();
  final _controller = TextEditingController();
  final List<_ChatBubble> _messages = [];
  String _mode = 'explain';
  String? _tool;
  String? _conversationId;
  bool _loading = false;
  Map<String, String>? _pendingImage;

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _pickImage() async {
    try {
      final picker = ImagePicker();
      final file = await picker.pickImage(source: ImageSource.gallery, imageQuality: 80);
      if (file == null) return;
      final bytes = await file.readAsBytes();
      if (!mounted) return;
      setState(() {
        _pendingImage = {
          'type': 'image',
          'mime_type': 'image/jpeg',
          'base64': base64Encode(bytes),
          'name': file.name,
        };
      });
    } catch (_) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('تعذّر اختيار الصورة، جرّب صورة تانية.')),
      );
    }
  }

  Future<void> _send() async {
    if (_loading) return;
    final rawText = _controller.text.trim();
    final hasImage = _pendingImage != null;
    if (rawText.isEmpty && !hasImage) return;

    final text = rawText.isEmpty ? 'اشرح محتوى الصورة المرفقة بالتفصيل.' : rawText;
    _controller.clear();
    final attachments = hasImage ? [_pendingImage!] : <Map<String, String>>[];
    setState(() {
      _loading = true;
      _pendingImage = null;
      _messages.add(_ChatBubble(isUser: true, text: text));
    });

    try {
      final res = await _ai.ask(
        message: text,
        mode: _mode,
        tool: _tool,
        conversationId: _conversationId,
        attachments: attachments,
      );
      _conversationId = res.conversationId.isNotEmpty ? res.conversationId : _conversationId;
      if (!mounted) return;
      setState(() {
        _messages.add(_ChatBubble(
          isUser: false,
          text: res.reply,
          meta: '${res.provider} · ${res.model}',
          citations: res.citations,
        ));
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _messages.add(_ChatBubble(isUser: false, text: e.toString().replaceFirst('Exception: ', ''), isError: true));
      });
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        SizedBox(
          height: 48,
          child: ListView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            children: AiService.modes.entries.map((entry) {
              final selected = _mode == entry.key;
              return Padding(
                padding: const EdgeInsets.only(left: 6),
                child: ChoiceChip(
                  label: Text(entry.value, style: const TextStyle(fontSize: 12)),
                  selected: selected,
                  onSelected: (_) => setState(() => _mode = entry.key),
                ),
              );
            }).toList(),
          ),
        ),
        SizedBox(
          height: 40,
          child: ListView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12),
            children: AiService.tools.entries.map((entry) {
              final selected = _tool == entry.key;
              return Padding(
                padding: const EdgeInsets.only(left: 6),
                child: FilterChip(
                  label: Text(entry.value, style: const TextStyle(fontSize: 11)),
                  selected: selected,
                  onSelected: (v) => setState(() => _tool = v ? entry.key : null),
                ),
              );
            }).toList(),
          ),
        ),
        Expanded(
          child: _messages.isEmpty
              ? const Center(
                  child: Padding(
                    padding: EdgeInsets.all(24),
                    child: Text(
                      'مساعد ابن الأزهر الذكي متصل مباشرة بالخادم الآمن.\nاختر الوضع أو الأداة ثم اكتب سؤالك أو أرفق صورة.',
                      textAlign: TextAlign.center,
                    ),
                  ),
                )
              : ListView.builder(
                  padding: const EdgeInsets.all(14),
                  itemCount: _messages.length,
                  itemBuilder: (context, i) {
                    final m = _messages[i];
                    return Align(
                      alignment: m.isUser ? Alignment.centerRight : Alignment.centerLeft,
                      child: Container(
                        margin: const EdgeInsets.only(bottom: 10),
                        padding: const EdgeInsets.all(12),
                        constraints: const BoxConstraints(maxWidth: 320),
                        decoration: BoxDecoration(
                          color: m.isUser
                              ? AzharColors.burgundy
                              : m.isError
                                  ? Colors.red.withValues(alpha: 0.14)
                                  : Theme.of(context).cardTheme.color,
                          borderRadius: BorderRadius.circular(14),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(m.text, style: TextStyle(color: m.isUser ? Colors.white : null, height: 1.5)),
                            if (m.citations.isNotEmpty) ...[
                              const SizedBox(height: 8),
                              Wrap(
                                spacing: 6,
                                runSpacing: 4,
                                children: m.citations
                                    .map((c) => Chip(label: Text('${c.bookTitle} ص ${c.pageNumber}', style: const TextStyle(fontSize: 10))))
                                    .toList(),
                              ),
                            ],
                            if (m.meta != null) ...[
                              const SizedBox(height: 4),
                              Text(m.meta!, style: const TextStyle(fontSize: 10, color: Colors.grey)),
                            ],
                          ],
                        ),
                      ),
                    );
                  },
                ),
        ),
        if (_pendingImage != null)
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14),
            child: Row(
              children: [
                const Icon(Icons.image_outlined, size: 16),
                const SizedBox(width: 6),
                Expanded(child: Text(_pendingImage!['name'] ?? 'صورة مرفقة', overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 12))),
                IconButton(onPressed: () => setState(() => _pendingImage = null), icon: const Icon(Icons.close, size: 18)),
              ],
            ),
          ),
        Padding(
          padding: const EdgeInsets.all(12),
          child: Row(
            children: [
              IconButton(onPressed: _pickImage, tooltip: 'إرفاق صورة', icon: const Icon(Icons.attach_file)),
              Expanded(
                child: TextField(
                  controller: _controller,
                  textInputAction: TextInputAction.send,
                  onSubmitted: (_) => _send(),
                  decoration: const InputDecoration(
                    hintText: 'اسأل مساعد ابن الأزهر...',
                    border: OutlineInputBorder(borderRadius: BorderRadius.all(Radius.circular(14))),
                    isDense: true,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              IconButton.filled(
                onPressed: _loading ? null : _send,
                style: IconButton.styleFrom(backgroundColor: AzharColors.burgundy),
                icon: _loading
                    ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                    : const Icon(Icons.send),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _ChatBubble {
  final bool isUser;
  final String text;
  final String? meta;
  final bool isError;
  final List<AiCitation> citations;
  _ChatBubble({required this.isUser, required this.text, this.meta, this.isError = false, this.citations = const []});
}
