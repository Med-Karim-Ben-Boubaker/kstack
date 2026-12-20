import importlib.util
import os
import unittest

spec = importlib.util.spec_from_file_location(
    "cs", os.path.join(os.path.dirname(__file__), "claude-settings.py"))
cs = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cs)

REPO = "/r/kstack"
OTHER = {"hooks": [{"type": "command", "command": "orca-hook"}]}


class ApplyTest(unittest.TestCase):
    def test_install_adds_three_hooks(self):
        out = cs.apply({}, REPO, True)
        self.assertEqual(sorted(out["hooks"]), ["PostToolUse", "PreToolUse", "UserPromptSubmit"])

    def test_install_twice_changes_nothing(self):
        once = cs.apply({}, REPO, True)
        self.assertEqual(cs.apply(once, REPO, True), once)

    def test_other_hooks_and_settings_kept(self):
        start = {"model": "opus", "hooks": {"UserPromptSubmit": [OTHER], "Stop": [OTHER]}}
        out = cs.apply(start, REPO, True)
        self.assertEqual(out["model"], "opus")
        self.assertEqual(out["hooks"]["UserPromptSubmit"][0], OTHER)
        self.assertEqual(out["hooks"]["Stop"], [OTHER])

    def test_remove_restores_original(self):
        start = {"hooks": {"UserPromptSubmit": [OTHER]}}
        installed = cs.apply(start, REPO, True)
        removed = cs.apply(installed, REPO, False)
        self.assertEqual(removed, {"hooks": {"UserPromptSubmit": [OTHER]}})

    def test_install_drops_the_old_brief_style(self):
        self.assertNotIn("outputStyle", cs.apply({"outputStyle": "Brief"}, REPO, True))

    def test_style_the_user_chose_is_kept(self):
        for install in (True, False):
            self.assertEqual(cs.apply({"outputStyle": "Explanatory"}, REPO, install)["outputStyle"], "Explanatory")


if __name__ == "__main__":
    unittest.main()
