#!/usr/bin/env python3
"""
从PDF单词书准确提取CET-4词汇
针对特定PDF格式优化
"""

import PyPDF2
import re
import json

def extract_text_from_pdf(pdf_path):
    """从PDF提取所有文本"""
    text = ""
    try:
        with open(pdf_path, 'rb') as file:
            pdf_reader = PyPDF2.PdfReader(file)
            print(f"PDF总页数: {len(pdf_reader.pages)}")

            for page_num in range(len(pdf_reader.pages)):
                page = pdf_reader.pages[page_num]
                text += page.extract_text() + "\n"

        print(f"提取文本完成，共 {len(text)} 字符")
        return text

    except Exception as e:
        print(f"读取PDF失败: {e}")
        return None

def parse_vocabulary_text(text):
    """
    解析PDF格式的词汇文本
    格式：序号单词 音标 释义
    例如：1abandon ə'bændən  vt. 丢弃 放弃 抛弃 n. 放纵
    """
    words = []
    lines = text.split('\n')

    # 模式1: 序号开头（如 "1abandon" 或 "10 absent"）
    # 匹配: 数字+单词(可能包含空格) 音标(可能包含空格) 释义
    pattern = r'^(\d+)\s*([a-zA-Z]+[a-zA-Z\'-]*)\s+([^\s]+(?:\s+[^\s]+)*)\s+(.+)$'

    count = 0
    errors = []

    for line_num, line in enumerate(lines, 1):
        line = line.strip()
        if not line or len(line) < 3:
            continue

        # 跳过标题行
        if '序号' in line and '单词' in line and '释义' in line:
            continue

        # 跳过页码（纯数字）
        if re.match(r'^\d+$', line):
            continue

        # 尝试匹配
        match = re.search(pattern, line)
        if match:
            seq_num = match.group(1)  # 序号（可以忽略）
            word = match.group(2).strip()
            pronunciation_match = match.group(3).strip()
            meaning = match.group(4).strip()

            # 清理音标 - 去掉括号内的音标标记
            # PDF中的音标可能像: ə'bændən
            pronunciation = pronunciation_match
            if pronunciation.startswith('/') and pronunciation.endswith('/'):
                pronunciation = pronunciation[1:-1]
            elif pronunciation.startswith('[') and ']' in pronunciation:
                pronunciation = pronunciation[1:pronunciation.index(']')]

            # 添加音标分隔符
            if not pronunciation.startswith('/'):
                pronunciation = '/' + pronunciation + '/'

            # 清理释义中的多余空格
            meaning = ' '.join(meaning.split())

            word_data = {
                "id": 0,  # 稍后分配
                "word": word.lower(),
                "pronunciation": pronunciation,
                "meaning": meaning,
                "partOfSpeech": "multiple",  # 可能有多个词性
                "frequency": 4,
                "level": "medium"
            }

            words.append(word_data)
            count += 1

            if count <= 10:
                try:
                    print(f"  Parsed: {word} {pronunciation} - {meaning[:50]}...")
                except UnicodeEncodeError:
                    print(f"  Parsed: {word} - [meaning contains special chars]")

        else:
            # 记录未匹配的行（前20个）
            if len(errors) < 20:
                errors.append(f"Line {line_num}: {line}")

    print(f"\n成功解析 {count} 个单词")
    if errors:
        print(f"未解析 {len(errors)} 行，前几个:")
        for err in errors[:5]:
            print(f"  {err}")

    return words

def main():
    print("=" * 60)
    print("PDF词汇提取工具（优化版）")
    print("=" * 60)

    pdf_path = "C:/Users/HUAWEI/xwechat_files/wxid_rb25wadfbo5d11_aadb/msg/file/2026-03/PDF大学英语四级词汇带音标-顺序版.pdf"

    print(f"\n正在读取PDF: {pdf_path}")
    text = extract_text_from_pdf(pdf_path)

    if not text:
        print("PDF读取失败")
        return

    print("\n开始解析词汇...")
    words = parse_vocabulary_text(text)

    if not words:
        print("未找到任何词汇，请检查PDF格式")
        return

    # 保存提取的词汇
    output_file = 'extracted_vocabulary_v2.json'
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(words, f, ensure_ascii=False, indent=2)

    print(f"\n已保存提取的词汇到: {output_file}")
    print(f"提取了 {len(words)} 个单词")

    # 预览
    print("\n前20个单词:")
    for i, w in enumerate(words[:20], 1):
        try:
            print(f"  {i:3d}. {w['word']:15s} {w['pronunciation']:20s} {w['meaning'][:40]}")
        except UnicodeEncodeError:
            print(f"  {i:3d}. {w['word']:15s} [content contains special characters]")

    # 询问是否合并
    merge = input("\n是否合并到主词汇库? (y/n): ").strip().lower()
    if merge == 'y':
        merge_with_existing(words)

def merge_with_existing(new_words):
    """合并到现有词汇库"""
    try:
        with open('public/data/vocabulary.json', 'r', encoding='utf-8') as f:
            existing = json.load(f)
    except FileNotFoundError:
        existing = []

    print(f"\n现有词汇: {len(existing)} 个")
    print(f"新词汇: {len(new_words)} 个")

    # 为新单词分配ID
    current_id = len(existing) + 1
    for word in new_words:
        word['id'] = current_id
        current_id += 1

    # 去重（基于单词）
    existing_words = set(w['word'].lower() for w in existing)
    unique_new = [w for w in new_words if w['word'].lower() not in existing_words]

    print(f"去重后新增: {len(unique_new)} 个单词")

    # 合并
    merged = existing + unique_new

    # 保存
    with open('public/data/vocabulary.json', 'w', encoding='utf-8') as f:
        json.dump(merged, f, ensure_ascii=False, indent=2)

    print(f"\n合并完成！总词汇数: {len(merged)}")
    print(f"保存到: public/data/vocabulary.json")

if __name__ == "__main__":
    main()
