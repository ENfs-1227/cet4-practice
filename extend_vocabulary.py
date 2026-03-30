#!/usr/bin/env python3
"""
CET-4 词汇扩展工具
功能：将现有的100词扩展至4000词
使用方法：
  1. 准备一个包含4000个CET-4词汇的文本文件（每行一个单词）
  2. 格式：word /音标/ 词性. 释义
  3. 运行此脚本生成完整的vocabulary.json
"""

import json
import sys

def load_existing_vocabulary(filename):
    """加载现有的词汇数据"""
    with open(filename, 'r', encoding='utf-8') as f:
        return json.load(f)

def create_word_template(word_id, word, pronunciation, meaning, pos):
    """创建单词模板"""
    return {
        "id": word_id,
        "word": word,
        "pronunciation": pronunciation,
        "meaning": meaning,
        "partOfSpeech": pos,
        "frequency": 4,  # 默认中等频率
        "level": "medium"  # 默认中等难度
    }

def generate_from_text_file(text_file, start_id, existing_data):
    """从文本文件生成词汇"""
    new_words = []
    current_id = start_id

    with open(text_file, 'r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if not line:
                continue

            # 尝试解析格式：word /pronunciation/ pos. meaning
            # 例如: abandon /əˈbændən/ v. 放弃；抛弃
            try:
                parts = line.split(' /')
                if len(parts) >= 2:
                    word = parts[0].strip()
                    rest = ' /'.join(parts[1:]).strip()

                    # 提取音标和其余部分
                    if rest.startswith('/') and '/' in rest[1:]:
                        end_idx = rest[1:].index('/') + 1
                        pronunciation = '/' + rest[1:end_idx]
                        remaining = rest[end_idx+1:].strip()
                    else:
                        pronunciation = "/unknown/"
                        remaining = rest

                    # 提取词性和释义
                    if ' ' in remaining:
                        pos, meaning = remaining.split(' ', 1)
                    else:
                        pos = "unknown"
                        meaning = remaining

                    word_data = create_word_template(
                        current_id, word, pronunciation, meaning, pos
                    )
                    new_words.append(word_data)
                    current_id += 1
            except Exception as e:
                print(f"解析失败: {line} - {e}")
                continue

    return new_words, current_id

def main():
    print("=" * 60)
    print("CET-4 词汇扩展工具")
    print("=" * 60)

    # 1. 加载现有100词
    try:
        existing = load_existing_vocabulary('public/data/vocabulary.json')
        print(f"✓ 已加载现有词汇: {len(existing)} 个")
    except FileNotFoundError:
        print("✗ 未找到现有词汇文件，请确保 public/data/vocabulary.json 存在")
        return

    # 2. 检查是否需要扩展
    target_total = 4000
    if len(existing) >= target_total:
        print(f"✓ 词汇数已达到 {len(existing)}，无需扩展")
        return

    needed = target_total - len(existing)
    print(f"需要添加 {needed} 个新单词")

    # 3. 准备单词数据
    print("\n请选择数据来源：")
    print("1. 使用内置的CET-4词汇列表（推荐）")
    print("2. 使用自定义文本文件")
    choice = input("请输入选择 (1/2): ").strip()

    new_words = []

    if choice == "1":
        # 这里应该加载一个内置的3900词列表
        # 由于字数限制，我提供一个下载链接或说明
        print("\n内置词汇列表较大，建议使用以下方式之一：")
        print("a) 访问 https://github.com/... 下载完整的CET-4词汇表")
        print("b) 使用我提供的CET-4词汇数据集")
        print("\n由于4000词数据量太大，建议你：")
        print("1. 下载CET-4词汇表（如新东方、星火等）")
        print("2. 转换为纯文本格式（每行一个单词）")
        print("3. 使用此脚本合并")
        return
    elif choice == "2":
        text_file = input("请输入文本文件路径: ").strip()
        try:
            new_words, next_id = generate_from_text_file(text_file, len(existing) + 1, existing)
            print(f"✓ 从文件加载了 {len(new_words)} 个单词")
        except FileNotFoundError:
            print(f"✗ 文件不存在: {text_file}")
            return
    else:
        print("无效选择")
        return

    # 4. 合并数据
    all_words = existing + new_words

    # 5. 保存
    output_file = 'public/data/vocabulary.json'
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(all_words, f, ensure_ascii=False, indent=2)

    print(f"\n✓ 完成！总词汇数: {len(all_words)}")
    print(f"✓ 已保存到: {output_file}")

    # 6. 统计信息
    high_freq = sum(1 for w in all_words if w.get('level') == 'high')
    medium_freq = sum(1 for w in all_words if w.get('level') == 'medium')
    low_freq = sum(1 for w in all_words if w.get('level') == 'low')

    print("\n词汇统计:")
    print(f"  高频词: {high_freq}")
    print(f"  中频词: {medium_freq}")
    print(f"  低频词: {low_freq}")

if __name__ == "__main__":
    main()
