#!/usr/bin/env python3
"""
从PDF单词书提取CET-4词汇并转换为JSON
"""

import PyPDF2
import re
import json
import sys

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
                if (page_num + 1) % 10 == 0:
                    print(f"已处理 {page_num + 1} 页...")

    except Exception as e:
        print(f"读取PDF失败: {e}")
        return None

    return text

def parse_vocabulary_lines(text):
    """
    解析词汇文本
    支持多种格式：
    1. abandon /əˈbændən/ v. 放弃；抛弃
    2. ability  /əˈbɪləti/  n. 能力；才能
    3. abandon  v. 放弃，抛弃
    """
    words = []
    lines = text.split('\n')

    # 正则模式
    patterns = [
        # 模式1: word /pronunciation/ pos. meaning
        r'^(\w+)\s+/\.*?([^/]+)\s*/\s*\.*?([a-z]+)\.?\s+(.+)$',
        # 模式2: word  /pronunciation/  pos. meaning
        r'^(\w+)\s+/\.*?([^/]+)\s*/\s*([a-z]+)\.?\s+(.+)$',
        # 模式3: word  v. meaning (无音标)
        r'^(\w+)\s+([a-z]+)\.?\s+(.+)$',
    ]

    count = 0
    for line_num, line in enumerate(lines, 1):
        line = line.strip()
        if not line or len(line) < 3:
            continue

        # 跳过页码、标题等
        if re.match(r'^[A-Z][a-z]+\s+[A-Z][a-z]+\s*$', line):  # 可能是章节标题
            continue
        if re.match(r'^\d+$', line):  # 纯数字（页码）
            continue
        if re.search(r'第\s*\w+\s*页', line):  # 中文字符页码
            continue
        if 'CET-4' in line or '四级' in line or '词汇' in line:
            continue

        word_data = None

        # 尝试匹配带音标的格式
        if '/' in line:
            match = re.search(r'(\w+)\s+/\.*?([^/]+)\s*/\s*([a-z]+)\.?\s+(.+)', line)
            if match:
                word = match.group(1)
                pronunciation = '/' + match.group(2).strip() + '/'
                pos = match.group(3)
                meaning = match.group(4).strip()
                word_data = {
                    "word": word,
                    "pronunciation": pronunciation,
                    "meaning": f"{pos}. {meaning}",
                    "partOfSpeech": pos,
                    "frequency": 4,
                    "level": "medium"
                }

        # 尝试匹配无音标的格式
        else:
            match = re.search(r'^(\w+)\s+([a-z]+)\.?\s+(.+)$', line)
            if match:
                word = match.group(1)
                pos = match.group(2)
                meaning = match.group(3).strip()
                word_data = {
                    "word": word,
                    "pronunciation": "/unknown/",
                    "meaning": f"{pos}. {meaning}",
                    "partOfSpeech": pos,
                    "frequency": 4,
                    "level": "medium"
                }

        if word_data:
            words.append(word_data)
            count += 1

        # 调试输出（前50行）
        if line_num <= 50 and not word_data:
            try:
                print(f"未解析: {line}")
            except UnicodeEncodeError:
                # 跳过包含特殊字符的行
                pass

    print(f"成功解析 {count} 个单词")
    return words

def main():
    print("=" * 60)
    print("PDF词汇提取工具")
    print("=" * 60)

    # 检查是否提供了文件路径作为命令行参数
    if len(sys.argv) > 1:
        pdf_path = sys.argv[1]
    else:
        pdf_path = input("请输入PDF文件路径: ").strip()

    print(f"\n正在读取PDF: {pdf_path}")
    text = extract_text_from_pdf(pdf_path)

    if not text:
        print("PDF读取失败")
        return

    print(f"\n提取的文本长度: {len(text)} 字符")
    print("开始解析词汇...")

    words = parse_vocabulary_lines(text)

    if not words:
        print("未找到任何词汇，请检查PDF格式")
        return

    # 保存到临时文件
    output_file = 'extracted_vocabulary.json'
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(words, f, ensure_ascii=False, indent=2)

    print(f"\n✓ 已保存提取的词汇到: {output_file}")
    print(f"✓ 提取了 {len(words)} 个单词")

    # 预览前10个
    print("\n前10个单词预览:")
    for i, w in enumerate(words[:10], 1):
        print(f"  {i}. {w['word']} {w['pronunciation']} - {w['meaning']}")

    # 询问是否合并到主词汇库
    merge = input("\n是否合并到主词汇库? (y/n): ").strip().lower()
    if merge == 'y':
        try:
            with open('public/data/vocabulary.json', 'r', encoding='utf-8') as f:
                existing = json.load(f)
        except FileNotFoundError:
            existing = []

        start_id = len(existing) + 1
        for w in words:
            w['id'] = start_id
            start_id += 1

        merged = existing + words

        with open('public/data/vocabulary.json', 'w', encoding='utf-8') as f:
            json.dump(merged, f, ensure_ascii=False, indent=2)

        print(f"\n✓ 合并完成！总词汇数: {len(merged)}")

if __name__ == "__main__":
    main()
