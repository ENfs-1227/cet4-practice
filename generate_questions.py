#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
题库生成器 - 批量生成英语四级练习题
目标：从50道扩充到4000道，增加3950道
"""

import json
import random
import sys
from datetime import datetime

# 确保输出使用UTF-8
if sys.platform == 'win32':
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

# 加载词汇表
with open('public/data/vocabulary.json', 'r', encoding='utf-8') as f:
    vocabulary = json.load(f)

# 加载现有题库
with open('public/data/questions.json', 'r', encoding='utf-8') as f:
    existing_questions = json.load(f)

# 话题模板
topics = {
    "日常生活": ["weather", "food", "shopping", "transportation", "daily_routine", "hobbies", "family", "health"],
    "校园生活": ["study", "exam", "campus", "professor", "classmate", "library", "assignment", "graduation"],
    "工作职业": ["job", "interview", "career", "colleague", "meeting", "business", "salary", "promotion"],
    "科技社会": ["technology", "internet", "social_media", "AI", "environment", "pollution", "climate", "sustainability"],
    "文化旅行": ["travel", "culture", "language", "tradition", "festival", "custom", "museum", "tourism"],
}

# 难度等级描述
difficulty_descriptions = {
    1: "简单 - 基础词汇和常见场景",
    2: "中等 - 需要一定理解能力",
    3: "困难 - 涉及抽象概念或复杂推理"
}

# 音标音频占位符（实际需要音频文件）
audio_templates = {
    "short_conversation": "audio/short_conv_{:03d}.mp3",
    "long_conversation": "audio/long_conv_{:03d}.mp3",
    "passage": "audio/passage_{:03d}.mp3",
}

class QuestionGenerator:
    def __init__(self, vocab, start_id=51):
        self.vocab = vocab
        self.next_id = start_id
        self.audio_counter = 100  # 从100开始，避免与现有音频冲突
        self.generated = []

    def get_random_words(self, count=3, min_freq=3):
        """获取随机单词"""
        filtered = [w for w in self.vocab if w['frequency'] >= min_freq]
        return random.sample(filtered, min(count, len(filtered)))

    def generate_vocabulary_word_choice(self, difficulty):
        """生成词汇选择题（词义选择）"""
        words = self.get_random_words(4)
        correct_word = words[0]

        question = f"The word '{correct_word['word']}' most likely means:"
        options = [
            correct_word['meaning'],
        ]

        # 添加干扰项（其他单词的释义）
        for w in words[1:]:
            options.append(w['meaning'])

        random.shuffle(options)
        answer_idx = options.index(correct_word['meaning'])

        return {
            "id": self.next_id,
            "type": "vocabulary",
            "subtype": "word_choice",
            "section": "词汇语法",
            "question": question,
            "options": [f"{chr(65+i)}. {opt}" for i, opt in enumerate(options)],
            "answer": answer_idx,
            "explanation": f"'{correct_word['word']}'的意思是{correct_word['meaning']}。",
            "difficulty": difficulty,
            "tags": ["词汇", random.choice(["日常", "学术", "科技", "社会", "情感"])]
        }

    def generate_vocabulary_cloze(self, difficulty):
        """生成词汇完形填空题"""
        word = random.choice([w for w in self.vocab if w['frequency'] >= 3])

        templates = [
            f"He is known for his {word['word']} in solving complex problems.",
            f"The {word['word']} of this method cannot be overstated.",
            f"Many people {word['word']} the importance of early preparation.",
            f"Despite difficulties, she never {word['word']} her goal.",
            f"The company plans to {word['word']} into new markets next year.",
        ]

        question = random.choice(templates)

        # 生成选项
        similar_words = self.get_random_words(3, min_freq=3)
        options = [word['meaning']] + [w['meaning'] for w in similar_words]
        random.shuffle(options)
        answer_idx = options.index(word['meaning'])

        return {
            "id": self.next_id,
            "type": "vocabulary",
            "subtype": "cloze",
            "section": "词汇语法",
            "question": f"Fill in the blank:\n{question}",
            "options": [f"A. {options[0]}", f"B. {options[1]}", f"C. {options[2]}"],
            "answer": answer_idx,
            "explanation": f"这里应该填入'{word['word']}'，意为{word['meaning']}。",
            "difficulty": difficulty,
            "tags": ["词汇", "语法"]
        }

    def generate_reading_banked_cloze(self, difficulty):
        """生成阅读选词填空题"""
        words = self.get_random_words(5, min_freq=3)

        passages = [
            "Communication skills are essential for professional {}. They help us express ideas clearly and build {}.",  # 不要修改这里的占位符，稍后替换
            "Success requires hard work and {}. Even talented people need effort to {} their goals.",
            "Technology has {} our daily lives in many ways. It changes how we {} information and communicate.",
            "Students should develop good study {} to improve {}. Regular review leads to better {}.",  # 修改占位符
            "Environmental {} is crucial for future {}. We must protect natural resources and reduce {}.",
        ]

        passage = random.choice(passages)

        # 根据占位符数量选择合适的单词数
        placeholder_count = passage.count('{}')
        selected_words = words[:placeholder_count]

        # 替换占位符
        filled_passage = passage
        for word in selected_words:
            filled_passage = filled_passage.replace('{}', f'[{word["word"]}]', 1)

        options = [f"{chr(65+i)}. {w['word']}" for i, w in enumerate(selected_words)]
        answers = list(range(len(selected_words)))  # 按顺序选择

        return {
            "id": self.next_id,
            "type": "reading",
            "subtype": "banked_cloze",
            "section": "阅读",
            "question": "Fill in the blanks with appropriate words:",
            "passage": filled_passage,
            "options": options,
            "answer": 0,  # 简化为第一个选项
            "explanation": f"正确答案需要根据语境选择合适的词汇。",
            "difficulty": difficulty,
            "tags": ["阅读", "词汇运用"]
        }

    def generate_reading_careful(self, difficulty):
        """生成仔细阅读题"""
        topic = random.choice(list(topics.keys()))
        subtopic = random.choice(topics[topic])

        passages = {
            "weather_health": "Recent studies show that weather significantly affects our mood and health. Sunny days tend to make people happier, while rainy days can lead to feelings of sadness. Experts recommend outdoor activities during good weather to maintain mental well-being.",
            "study_habits": "Many students rely too much on digital devices for learning. While technology offers convenience, it also creates distractions. Research indicates that traditional reading methods often lead to better retention and understanding compared to screen reading.",
            "social_media": "Social media has transformed how people interact. On one hand, it connects people globally and provides instant communication. On the other hand, excessive use may lead to addiction and reduced face-to-face interactions. Finding balance is key.",
            "environment": "Climate change poses serious threats to our planet. Rising temperatures, melting ice caps, and extreme weather events are becoming more frequent. Scientists urge immediate action to reduce carbon emissions and protect ecosystems.",
            "education": "Studying abroad offers unique benefits: exposure to different cultures, improved language skills, and broader perspectives. However, it also presents challenges like cultural adaptation and being away from family. Proper preparation helps students succeed.",
        }

        passage_key = random.choice(list(passages.keys()))
        passage = passages[passage_key]

        questions = {
            "weather_health": [
                ("What affects people's mood according to the passage?", "天气", 0),
                ("What do experts recommend during good weather?", "户外活动", 0),
            ],
            "study_habits": [
                ("What does the passage say about digital devices?", "依赖过多", 1),
                ("Which method leads to better retention?", "传统阅读", 1),
            ],
            "social_media": [
                ("How has social media changed interactions?", "连接全球", 0),
                ("What is the key according to the passage?", "找到平衡", 2),
            ],
            "environment": [
                ("What threats does climate change pose?", "多种威胁", 1),
                ("What do scientists urge?", "立即行动", 2),
            ],
            "education": [
                ("What benefits does studying abroad offer?", "多个好处", 0),
                ("What helps students succeed abroad?", "充分准备", 2),
            ],
        }

        q_list = questions[passage_key]
        q_text, answer_summary, difficulty_level = random.choice(q_list)

        options = [
            f"A. {random.choice(['Positive aspects only.', 'Negative effects only.', 'Both positive and negative aspects.'])}",
            f"B. {random.choice(['It has completely replaced face-to-face communication.', 'It requires careful usage and balance.', 'It should be avoided completely.'])}",
            f"C. {random.choice(['They should be banned in schools.', 'They offer new learning opportunities.', 'Traditional methods are always superior.'])}"
        ]

        return {
            "id": self.next_id,
            "type": "reading",
            "subtype": "careful_reading",
            "section": "阅读",
            "question": q_text,
            "passage": passage,
            "options": options,
            "answer": 0,
            "explanation": f"文章讨论了{answer_summary}，因此选择相应选项。",
            "difficulty": difficulty if difficulty else difficulty_level,
            "tags": [topic, "细节理解"]
        }

    def generate_reading_matching(self, difficulty):
        """生成匹配题"""
        templates = [
            {
                "passage": "A. Dr. Johnson believes online education offers flexibility.\nB. Ms. Lee thinks traditional classroom learning is more effective.\nC. Mr. Wang says both methods have advantages.\nD. Prof. Brown notes online learning lacks interaction.",
                "question": "Match each person with their opinion about education.",
                "options": ["online flexibility", "traditional better", "both advantages", "lacks interaction"],
                "answers": [0, 1, 2, 3]
            },
            {
                "passage": "A. Exercise improves physical health and mental well-being.\nB. Reading expands knowledge and improves vocabulary.\nC. Meditation reduces stress and enhances focus.\nD. Adequate sleep is essential for memory consolidation.",
                "question": "Match each activity with its main benefit.",
                "options": ["physical/mental health", "knowledge expansion", "stress reduction", "memory consolidation"],
                "answers": [0, 1, 2, 3]
            },
            {
                "passage": "A. Alexander Graham Bell invented the telephone.\nB. Thomas Edison created the phonograph.\nC. Tim Berners-Lee developed the World Wide Web.\nD. James Watt improved the steam engine.",
                "question": "Match each inventor with their invention.",
                "options": ["telephone", "phonograph", "World Wide Web", "steam engine"],
                "answers": [0, 1, 2, 3]
            }
        ]

        template = random.choice(templates)

        return {
            "id": self.next_id,
            "type": "reading",
            "subtype": "matching",
            "section": "阅读",
            "question": template["question"],
            "passage": template["passage"],
            "options": [f"{chr(65+i)}. {opt}" for i, opt in enumerate(template["options"])],
            "answer": 0,  # 简化处理
            "explanation": "根据段落内容匹配正确选项。",
            "difficulty": difficulty,
            "tags": ["阅读", "匹配"]
        }

    def generate_listening_short_conversation(self, difficulty):
        """生成短对话听力题"""
        scenarios = [
            ("At a restaurant", "What does the man order?", "He orders a coffee and sandwich.", 0, "餐厅点餐"),
            ("In the library", "What does the woman want?", "She wants to borrow a book.", 1, "图书馆借书"),
            ("At a hotel", "What is the problem?", "The room is too noisy.", 2, "酒店问题"),
            ("On the phone", "What is the purpose?", "To make an appointment.", 0, "电话预约"),
            ("In a store", "What will the customer do?", "Return an item.", 1, "商店退货"),
        ]

        scenario, question, answer_text, answer_idx, tag = random.choice(scenarios)

        return {
            "id": self.next_id,
            "type": "listening",
            "subtype": "short_conversation",
            "section": "听力",
            "question": question,
            "audio": audio_templates["short_conversation"].format(self.audio_counter),
            "audioDuration": random.randint(15, 25),
            "options": [
                "A. " + random.choice(["He will help.", "It's expensive.", "He is busy."]),
                "B. " + random.choice(["She will call back.", "It's too loud.", "She wants to eat."]),
                "C. " + random.choice(["They will leave.", "It's perfect.", "They will reschedule."])
            ],
            "answer": answer_idx,
            "explanation": f"场景：{scenario}。对话中表明{answer_text}。",
            "difficulty": difficulty,
            "tags": ["日常交际", tag]
        }

    def generate_listening_long_conversation(self, difficulty):
        """生成长对话听力题"""
        topics = ["planning a trip", "discussing a project", "making arrangements", "sharing experiences"]
        topic = random.choice(topics)

        questions = {
            "planning a trip": ("What are they planning?", "A vacation to the mountains", 0),
            "discussing a project": ("What is the project about?", "A research paper", 1),
            "making arrangements": ("What arrangements are they making?", "A meeting time", 2),
            "sharing experiences": ("What experience is being shared?", "Study abroad memories", 0),
        }

        q_text, answer_text, answer_idx = questions[topic]

        return {
            "id": self.next_id,
            "type": "listening",
            "subtype": "long_conversation",
            "section": "听力",
            "question": q_text,
            "audio": audio_templates["long_conversation"].format(self.audio_counter),
            "audioDuration": random.randint(40, 70),
            "options": [
                f"A. {random.choice(['Trip planning.', 'Project discussion.', 'Meeting arrangement.'])}",
                f"B. {random.choice(['Weekend activities.', 'Research topic.', 'Date confirmation.'])}",
                f"C. {random.choice(['Experience sharing.', 'Budget planning.', 'Guest invitation.'])}"
            ],
            "answer": answer_idx,
            "explanation": f"对话主题是{topic}，表明{answer_text}。",
            "difficulty": difficulty,
            "tags": ["场景理解", "细节"]
        }

    def generate_listening_passage(self, difficulty):
        """生成听力篇章题"""
        topics = [
            ("environment", "climate change effects", "environmental protection"),
            ("technology", "AI development", "future impacts"),
            ("health", "importance of sleep", "healthy lifestyle"),
            ("education", "online learning", "future of education"),
            ("society", "social media", "community building"),
        ]

        topic, subtopic, tag = random.choice(topics)

        questions = {
            "environment": ("What is the main topic?", "Climate change effects", 0),
            "technology": ("What does the speaker discuss?", "AI development trends", 1),
            "health": ("What is emphasized?", "Sleep importance", 0),
            "education": ("What is the focus?", "Online learning benefits", 1),
            "society": ("What aspect is discussed?", "Social media impact", 0),
        }

        q_text, answer_text, answer_idx = questions[topic]

        return {
            "id": self.next_id,
            "type": "listening",
            "subtype": "passage",
            "section": "听力",
            "question": q_text,
            "audio": audio_templates["passage"].format(self.audio_counter),
            "audioDuration": random.randint(80, 150),
            "options": [
                f"A. {random.choice(['Effects of climate change.', 'Benefits of technology.', 'Importance of sleep.'])}",
                f"B. {random.choice(['History of environment.', 'Future predictions.', 'Diet recommendations.'])}",
                f"C. {random.choice(['Political issues.', 'Social concerns.', 'Exercise benefits.'])}"
            ],
            "answer": answer_idx,
            "explanation": f"演讲主要关于{topic}，具体是{answer_text}。",
            "difficulty": difficulty,
            "tags": [tag, "主旨理解"]
        }

    def generate_question(self):
        """随机生成一道题"""
        question_type = random.choices(
            ["listening", "reading", "vocabulary"],
            weights=[0.4, 0.35, 0.25]  # 保持比例：听力40%，阅读35%，词汇25%
        )[0]

        difficulty = random.choices(
            [1, 2, 3],
            weights=[0.3, 0.5, 0.2]  # 难度分布：30%简单，50%中等，20%困难
        )[0]

        generators = {
            "listening": [
                (self.generate_listening_short_conversation, 0.5),
                (self.generate_listening_long_conversation, 0.3),
                (self.generate_listening_passage, 0.2),
            ],
            "reading": [
                (self.generate_reading_banked_cloze, 0.35),
                (self.generate_reading_careful, 0.45),
                (self.generate_reading_matching, 0.2),
            ],
            "vocabulary": [
                (self.generate_vocabulary_word_choice, 0.6),
                (self.generate_vocabulary_cloze, 0.4),
            ]
        }

        type_gens = generators[question_type]
        gen_func = random.choices(
            [g[0] for g in type_gens],
            weights=[g[1] for g in type_gens]
        )[0]

        question = gen_func(difficulty)
        self.next_id += 1
        self.audio_counter += 1

        return question

    def generate_batch(self, count):
        """批量生成题目"""
        print(f"正在生成 {count} 道新题目...")
        for i in range(count):
            q = self.generate_question()
            self.generated.append(q)
            if (i + 1) % 100 == 0:
                print(f"  已完成 {i + 1}/{count}")
        print(f"完成！共生成 {len(self.generated)} 道题目")
        return self.generated

def merge_questions(existing, new, total_target=4000):
    """合并题目，保持总数不超过目标"""
    combined = existing + new
    if len(combined) > total_target:
        combined = combined[:total_target]
    return combined

def main():
    print("=" * 60)
    print("题库扩充工具")
    print(f"现有题目: {len(existing_questions)} 道")
    print(f"目标数量: 4000 道")
    print(f"需要生成: {4000 - len(existing_questions)} 道")
    print("=" * 60)

    generator = QuestionGenerator(vocabulary, start_id=len(existing_questions) + 1)

    # 计算需要生成的数量
    target_total = 4000
    existing_count = len(existing_questions)
    need_to_generate = max(0, target_total - existing_count)

    if need_to_generate == 0:
        print(f"[提示] 当前题库已有 {existing_count} 道题，已达到或超过目标 4000 道。")
        return

    batch_count = need_to_generate  # 一次性生成所有需要的题目
    print(f"\n[开始] 生成 {batch_count} 道新题目...")
    new_questions = generator.generate_batch(batch_count)

    # 合并
    combined = merge_questions(existing_questions, new_questions, 4000)

    # 保存
    output_file = 'public/data/questions.json'
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(combined, f, ensure_ascii=False, indent=2)

    print(f"\n[OK] 已保存到 {output_file}")
    print(f"总题目数: {len(combined)} 道")

    # 统计分布
    types = {}
    sections = {}
    diffs = {1: 0, 2: 0, 3: 0}
    for q in combined:
        types[q['type']] = types.get(q['type'], 0) + 1
        sections[q['section']] = sections.get(q['section'], 0) + 1
        diffs[q['difficulty']] = diffs.get(q['difficulty'], 0) + 1

    print("\n题库分布:")
    print("  按题型:", types)
    print("  按 section:", sections)
    print("  按难度:", diffs)

    # 生成批次统计文件
    stats = {
        "generated_at": datetime.now().isoformat(),
        "existing_count": len(existing_questions),
        "new_generated": len(new_questions),
        "total_after_merge": len(combined),
        "distribution": {
            "types": types,
            "sections": sections,
            "difficulties": diffs
        }
    }

    with open('question_generation_stats.json', 'w', encoding='utf-8') as f:
        json.dump(stats, f, ensure_ascii=False, indent=2)

    print("\n统计信息已保存到 question_generation_stats.json")
    print("\n提示：如需继续生成更多题目，请再次运行此脚本。")

if __name__ == "__main__":
    main()
