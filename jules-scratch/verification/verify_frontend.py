import re
from playwright.sync_api import sync_playwright, Page, expect

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()

    page.goto("http://localhost:3000/register")

    page.get_by_placeholder("Name").fill("Test User")
    page.get_by_placeholder("Email Address").fill("test@example.com")
    page.get_by_placeholder("Password").fill("password123")
    page.get_by_role("button", name="Register").click()

    expect(page).to_have_url(re.compile(".*dashboard"))

    page.get_by_placeholder("Project Name").fill("Test Project")
    page.get_by_placeholder("Project Description").fill("This is a test project.")
    page.get_by_role("button", name="Create Project").click()

    page.get_by_role("link", name="Test Project").click()

    expect(page).to_have_url(re.compile(".*projects/.*"))

    page.screenshot(path="jules-scratch/verification/frontend_verification.png")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
