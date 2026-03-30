#!/usr/bin/env python3
"""
检查PDF提取的原始文本格式
"""

import PyPDF2

def extract_sample_text(pdf_path, num_pages=5):
    """提取前几页的文本样本"""
    text = ""
    try:
        with open(pdf_path, 'rb') as file:
            pdf_reader = PyPDF2.PdfReader(file)
            total_pages = len(pdf_reader.pages)

            for page_num in range(min(num_pages, total_pages)):
                page = pdf_reader.pages[page_num]
                page_text = page.extract_text()
                text += f"\n{'='*60}\n"
                text += f"Page {page_num + 1}\n"
                text += f"{'='*60}\n"
                text += page_text
                print(f"Extracted page {page_num + 1}")

    except Exception as e:
        print(f"Error: {e}")
        return None

    return text

if __name__ == "__main__":
    pdf_path = "C:/Users/HUAWEI/xwechat_files/wxid_rb25wadfbo5d11_aadb/msg/file/2026-03/PDF大学英语四级词汇带音标-顺序版.pdf"

    print("Extracting sample text from PDF...")
    sample = extract_sample_text(pdf_path, 3)

    if sample:
        # 保存到文件
        with open('pdf_sample.txt', 'w', encoding='utf-8') as f:
            f.write(sample)

        print(f"\nSaved sample to: pdf_sample.txt")
        print(f"Total characters: {len(sample)}")

        # 打印前2000字符
        print("\nFirst 2000 characters:")
        print(sample[:2000])
        print("\n...")
