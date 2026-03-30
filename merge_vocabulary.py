#!/usr/bin/env python3
"""
合并提取的词汇到主词汇库
"""

import json

# 加载现有词汇（100个）
with open('public/data/vocabulary.json', 'r', encoding='utf-8') as f:
    existing = json.load(f)

print(f"现有词汇: {len(existing)} 个")

# 加载新提取的词汇（3719个）
with open('extracted_vocabulary.json', 'r', encoding='utf-8') as f:
    new_words = json.load(f)

print(f"新提取词汇: {len(new_words)} 个")

# 为新单词分配ID（从101开始）
current_id = len(existing) + 1
for word in new_words:
    word['id'] = current_id
    current_id += 1

# 合并
merged = existing + new_words

# 保存
with open('public/data/vocabulary.json', 'w', encoding='utf-8') as f:
    json.dump(merged, f, ensure_ascii=False, indent=2)

print(f"\n* 合并完成！总词汇数: {len(merged)}")
print(f"* 新增: {len(new_words)} 个单词")
print(f"* 保存到: public/data/vocabulary.json")

# 统计
high_freq = sum(1 for w in merged if w.get('level') == 'high')
medium_freq = sum(1 for w in merged if w.get('level') == 'medium')
low_freq = sum(1 for w in merged if w.get('level') == 'low')
with_example = sum(1 for w in merged if w.get('example'))

print(f"\n词汇统计:")
print(f"  总词数: {len(merged)}")
print(f"  高频词: {high_freq}")
print(f"  中频词: {medium_freq}")
print(f"  低频词: {low_freq}")
print(f"  带例句: {with_example}")
