"""Browser smoke test. Requires Selenium, Chrome and a matching ChromeDriver."""
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait

handler = partial(SimpleHTTPRequestHandler, directory=str(Path(__file__).parent))
server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
Thread(target=server.serve_forever, daemon=True).start()
options = webdriver.ChromeOptions()
options.add_argument("--headless=new")
options.add_argument("--window-size=1440,1100")
options.add_argument("--lang=nb-NO")
with webdriver.Chrome(options=options) as browser:
    wait = WebDriverWait(browser, 40)
    for path in ("classroom.html", "index.html"):
        browser.get(f"http://127.0.0.1:{server.server_port}/{path}")
        browser.find_element(By.ID, "localMap").click()
        def field(name):
            return browser.execute_script(
                "return Array.from(document.body.children).find(x=>x.shadowRoot?.getElementById('map')).shadowRoot.getElementById(arguments[0])",
                name)
        def ready():
            wait.until(lambda _: "ppm" in field("mean").text)
        ready()
        if path == "index.html":
            field("fill").click()
            ready()
        assert "25 elever" in field("people").text
        assert len(field("list").find_elements(By.TAG_NAME, "tr")) == 25
        field("highest").click()
        assert "Elev" in field("probe").text
        field("pin").click()
        field("clear").click()
        ready()
        assert "0 elever" in field("people").text
        field("undo").click()
        ready()
        assert "25 elever" in field("people").text
        assert "Husket" in field("comparison").text
        if path == "classroom.html":
            field("search").click()
            wait.until(lambda _: "alternativer" in field("advice").text)
            print(field("advice").text)
            if field("apply").is_displayed():
                field("apply").click()
                ready()
                assert "Husket" in field("comparison").text
        field("close").click()
        if path == "classroom.html":
            browser.find_element(By.ID, "measureLink").click()
            browser.find_element(By.ID, "useDemo").click()
            browser.find_element(By.ID, "applyDecay").click()
            assert browser.find_element(By.ID, "base").get_attribute("value") == "324"
            assert browser.find_element(By.ID, "windowFlow").get_attribute("value") == "322"
            browser.find_element(By.ID, "localMap").click()
            ready()
            assert field("windowFlow").get_attribute("value") == "322"
            field("close").click()
        print(path, "passed")
server.shutdown()
