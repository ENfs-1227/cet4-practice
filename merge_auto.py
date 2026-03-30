#!/usr/bin/env python3
"""
自动合并提取的词汇到主词汇库（无交互）
"""

import json

# 加载现有词汇
with open('public/data/vocabulary.json', 'r', encoding='utf-8') as f:
    existing = json.load(f)

print(f"现有词汇: {len(existing)} 个")

# 加载新提取的词汇
with open('extracted_vocabulary_v2.json', 'r', encoding='utf-8') as f:
    new_words = json.load(f)

print(f"新提取词汇: {len(new_words)} 个")

# 获取现有单词集合（小写）用于去重
existing_words = set(w['word'].lower() for w in existing)

# 筛选出新的单词（去重）
unique_new = [w for w in new_words if w['word'].lower() not in existing_words]
print(f"去重后新增: {len(unique_new)} 个单词")

# 为新单词分配ID
current_id = len(existing) + 1
for word in unique_new:
    word['id'] = current_id
    current_id += 1

# 合并
merged = existing + unique_new

# 保存
with open('public/data/vocabulary.json', 'w', encoding='utf-8') as f:
    json.dump(merged, f, ensure_ascii=False, indent=2)

print(f"\n合并完成！总词汇数: {len(merged)}")
print(f"保存到: public/data/vocabulary.json")

# 统计
with_meaning = sum(1 for w in merged if w.get('meaning'))
print(f"带释义的单词: {with_meaning}")
