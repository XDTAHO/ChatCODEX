"""用真的 Chrome 打開網頁檢查。任何一項失敗就回傳錯誤，GitHub 會顯示紅叉。"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
failed = 0


def check(name, passed):
    global failed
    print(("[通過] " if passed else "[失敗] ") + name)
    if not passed:
        failed += 1
        print(f"::error::{name}")


with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")

    def open_page(path):
        page = browser.new_page()
        page.set_default_timeout(5000)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto((ROOT / path).as_uri(), wait_until="domcontentloaded")
        return page, errors

    # 1. 流程說明頁
    page, errors = open_page("flow-demo/index.html")
    check("流程頁：標題正確", page.title() == "AI 協作流程說明")
    check("流程頁：五個步驟都在", page.locator("#steps .step").count() == 5)
    page.click("#broken")
    check("流程頁：按「不小心改壞」會顯示未通過", "檢查未通過" in page.inner_text("#result"))
    page.click("#good")
    check("流程頁：按「修改正確」會顯示通過", "檢查通過" in page.inner_text("#result"))
    check("流程頁：沒有程式錯誤", not errors)

    # 2. 點檢測試頁（兩個版本）
    for version in ("single", "split"):
        page, errors = open_page(f"test-collab/{version}/index.html")
        check(f"點檢頁 {version}：600 筆資料完整", "共 600 筆" in page.inner_text("#pageInfo"))
        page.click("#next")
        check(f"點檢頁 {version}：可以換頁", "第 2 / 30 頁" in page.inner_text("#pageInfo"))
        page.fill("#keyword", "EQ-0001")
        check(f"點檢頁 {version}：可以搜尋", "共 1 筆" in page.inner_text("#pageInfo"))
        check(f"點檢頁 {version}：沒有程式錯誤", not errors)

    browser.close()

print(f"\n結果：{'全部通過' if not failed else f'{failed} 項失敗'}")
sys.exit(1 if failed else 0)
