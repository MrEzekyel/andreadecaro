from fivestack.redditposts import reddit_md
from fivestack.tg_api import _markup


def test_punteggiatura_dentro_il_grassetto():
    assert reddit_md("**In breve**: ciao") == "**In breve:** ciao"
    assert reddit_md("i **server Discord**, i **gruppi**.") == "i **server Discord,** i **gruppi.**"
    assert reddit_md("*nota*: qui") == "*nota:* qui"


def test_testo_gia_corretto_non_cambia():
    for s in ["**In breve:** per trovare", "## Titolo\n\n1. **Discord**: x".replace("**: x", ":** x"), "2 * 3 * 4", "a**b**c", "- **grado** e"]:
        assert reddit_md(s) == s


def test_bottoni_con_link_e_azione():
    m = _markup({"inline_keyboard": [[{"text": "Apri", "url": "https://old.reddit.com/r/x/submit"}],
                                     [{"text": "Fatto", "callback_data": "r:1"}]]})
    assert m.inline_keyboard[0][0].url.startswith("https://old.reddit.com")
    assert m.inline_keyboard[1][0].callback_data == "r:1"
