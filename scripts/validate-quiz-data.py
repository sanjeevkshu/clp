#!/usr/bin/env python3
"""Validate CLP quiz source records and generated runtime copies."""
import argparse, json, sys
from pathlib import Path

def fail(message): raise ValueError(message)
def load(path):
    try: return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc: fail(f"{path}: {exc}")
def unique(values, label):
    if len(values) != len(set(values)): fail(f"{label} must be unique.")
def validate(source, published):
    registry_path=source/"registry.json"; registry=load(registry_path)
    if registry.get("schemaVersion")!="1.0": fail("Registry schemaVersion must be 1.0.")
    cats, records=registry.get("categories"), registry.get("quizzes")
    if not isinstance(cats,list) or not isinstance(records,list): fail("Registry categories and quizzes must be arrays.")
    unique([x.get("categoryId") for x in cats],"Category IDs")
    unique([x.get("quizId") for x in records],"Quiz IDs")
    cat_ids={x["categoryId"] for x in cats}; total=0
    for record in records:
        qid=record.get("quizId"); cid=record.get("categoryId")
        if cid not in cat_ids: fail(f"{qid}: unknown category.")
        if record.get("status") not in {"draft","published"}: fail(f"{qid}: invalid status.")
        aid,aurl=record.get("articleId"),record.get("articleUrl")
        if (aid is None)!=(aurl is None): fail(f"{qid}: articleId/articleUrl must both be set or null.")
        filename=record.get("quizFile","")
        if not filename or Path(filename).name!=filename: fail(f"{qid}: quizFile must be a sibling filename.")
        src=source/filename; quiz=load(src)
        if quiz.get("schemaVersion")!="1.0" or quiz.get("quizId")!=qid: fail(f"{qid}: schema or ID mismatch.")
        if quiz.get("status")!=record.get("status") or quiz.get("category",{}).get("id")!=cid: fail(f"{qid}: status/category mismatch.")
        article=quiz.get("article")
        if aid is None:
            if article is not None: fail(f"{qid}: standalone quiz must use article: null.")
        elif not isinstance(article,dict) or article.get("articleId")!=aid or article.get("url")!=aurl: fail(f"{qid}: article mapping mismatch.")
        questions=quiz.get("questions")
        if not isinstance(questions,list) or len(questions)!=10: fail(f"{qid}: pilot requires exactly 10 questions.")
        total+=len(questions); unique([x.get("questionId") for x in questions],f"{qid} question IDs")
        topics={x.get("topicId") for x in quiz.get("topics",[])}; positions=[0,0,0,0]
        for q in questions:
            qid2=q.get("questionId")
            if q.get("topicId") not in topics: fail(f"{qid}/{qid2}: undeclared topic.")
            if not q.get("prompt") or not q.get("explanation"): fail(f"{qid}/{qid2}: prompt/explanation required.")
            opts=q.get("options")
            if not isinstance(opts,list) or len(opts)!=4: fail(f"{qid}/{qid2}: exactly four options required.")
            ids=[x.get("optionId") for x in opts]; unique(ids,f"{qid}/{qid2} option IDs")
            if any(not x.get("text") for x in opts): fail(f"{qid}/{qid2}: empty option text.")
            correct=q.get("correctOptionIds")
            if not isinstance(correct,list) or not correct or len(correct)!=len(set(correct)): fail(f"{qid}/{qid2}: invalid correctOptionIds.")
            if any(x not in ids for x in correct): fail(f"{qid}/{qid2}: answer key must reference option IDs, never positions.")
            if q.get("type")=="single-select" and len(correct)!=1: fail(f"{qid}/{qid2}: single-select requires one answer.")
            if q.get("type") not in {"single-select","multi-select"}: fail(f"{qid}/{qid2}: unsupported type.")
            if not isinstance(q.get("points",1),(int,float)) or q.get("points",1)<=0: fail(f"{qid}/{qid2}: points must be positive.")
            if len(correct)==1: positions[ids.index(correct[0])]+=1
        if quiz.get("settings",{}).get("shuffleOptions") is not True: fail(f"{qid}: shuffleOptions must be true.")
        if max(positions)==len(questions): fail(f"{qid}: all correct answers occupy the same authored position.")
        if published is not None:
            target=published/filename
            if not target.is_file() or target.read_bytes()!=src.read_bytes(): fail(f"{qid}: runtime file missing or differs from source.")
    if published is not None:
        target=published/"registry.json"
        if not target.is_file() or target.read_bytes()!=registry_path.read_bytes(): fail("Runtime registry missing or differs from source.")
    print(f"Validated {len(records)} quiz records and {total} questions.")
def main():
    p=argparse.ArgumentParser(); p.add_argument("--source-dir",type=Path,required=True); p.add_argument("--published-dir",type=Path); a=p.parse_args()
    try: validate(a.source_dir,a.published_dir)
    except ValueError as e: print(f"ERROR: {e}",file=sys.stderr); return 1
    return 0
if __name__=="__main__": raise SystemExit(main())
