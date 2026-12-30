import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, URL } from "node:url";
import { Buffer } from "node:buffer";
import process from "node:process";
import { checkHtml } from "../scripts/lib/check.mjs";
import { inlineSelectedImage } from "../scripts/lib/images.mjs";

const png = Buffer.from(
	"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6vGAAAAAASUVORK5CYII=",
	"base64",
);
const html = (content) => `<!doctype html><html><head><title>Demo</title></head><body>${content}</body></html>`;
async function workspace(t) {
	const root = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), "interactive-webpage-")));
	t.after(() => fs.rm(root, { recursive: true, force: true }));
	return root;
}

test("check reads final HTML directly, accepts public and embedded resources, and does not write or execute", async (t) => {
	const root = await workspace(t);
	const content = html(
		`<link rel="stylesheet" href="https://cdn.example/a.css"><img src="https://cdn.example/a.png"><img src="data:image/png;base64,${png.toString("base64")}">
		<video controls preload="metadata" src="https://cdn.example/clip.mp4"></video>
		<audio controls><source src="https://cdn.example/lesson.mp3" type="audio/mpeg"></audio>
		<style>body{background:url(https://cdn.example/b.png)}</style><script>throw new Error('must not execute'); fetch('https://api.example');</script><button onclick="return 1 &lt; 2">Go</button><textarea><img src="asset:example"></textarea>`,
	);
	await fs.writeFile(path.join(root, "index.html"), content);
	const result = await checkHtml("index.html", { workspace: root });
	assert.equal(result.staticChecks, "passed");
	assert.equal(result.inlineScripts, 1);
	assert.equal(result.browserInteraction, "not-verified");
	assert.equal(await fs.readFile(path.join(root, "index.html"), "utf8"), content);
	assert.deepEqual(await fs.readdir(root), ["index.html"]);
});

test("check reports external and module scripts as unverified without blocking them", async (t) => {
	const root = await workspace(t);
	await fs.writeFile(
		path.join(root, "index.html"),
		html('<script src="https://cdn.example/a.js"></script><script type="module">export const x = 1;</script>'),
	);
	const result = await checkHtml("index.html", { workspace: root });
	assert.deepEqual(result.warnings, ["EXTERNAL_SCRIPT_NOT_CHECKED", "MODULE_SCRIPT_NOT_CHECKED"]);
});

test("check rejects malformed documents, invalid JS/JSON and unresolved image placeholders", async (t) => {
	const root = await workspace(t);
	for (const [content, code] of [
		["<p>fragment</p>", "HTML_DOCUMENT_REQUIRED"],
		[html("<script>const = 1;</script>"), "SCRIPT_SYNTAX_INVALID"],
		[html('<button onclick="const = 1">Go</button>'), "SCRIPT_SYNTAX_INVALID"],
		[html('<script type="application/json">{bad}</script>'), "SCRIPT_JSON_INVALID"],
		[html('<img src="asset:hero">'), "ASSET_PLACEHOLDER_UNRESOLVED"],
		[html('<video controls src="asset:clip"></video>'), "ASSET_PLACEHOLDER_UNRESOLVED"],
		[html('<style>body{background:url("asset:hero")}</style>'), "ASSET_PLACEHOLDER_UNRESOLVED"],
		[html('<img src="x" src="y">'), "HTML_ATTRIBUTE_DUPLICATE"],
	]) {
		await fs.writeFile(path.join(root, "index.html"), content);
		await assert.rejects(checkHtml("index.html", { workspace: root }), { code });
	}
});

test("file checks preserve workspace boundaries, reject links and oversized input", async (t) => {
	const root = await workspace(t);
	await fs.writeFile(path.join(root, "index.html"), html("ready"));
	await fs.symlink(path.join(root, "index.html"), path.join(root, "link.html"));
	for (const file of ["../outside.html", "link.html"])
		await assert.rejects(checkHtml(file, { workspace: root }), { code: "PATH_REJECTED" });
	assert.equal((await checkHtml(path.join(root, "index.html"), { workspace: root })).staticChecks, "passed");
	await fs.writeFile(path.join(root, "large.html"), html(`<!--${"a".repeat(9 * 1024 * 1024)}-->`));
	assert.equal((await checkHtml("large.html", { workspace: root })).staticChecks, "passed");
	await fs.truncate(path.join(root, "large.html"), 100 * 1024 * 1024 + 1);
	await assert.rejects(checkHtml("large.html", { workspace: root }), { code: "FILE_TOO_LARGE" });
});

test("inline replaces only one selected image and leaves other resources intact", async (t) => {
	const root = await workspace(t);
	const source = html(
		'<style>main{background:url("__SELECTED_IMAGE__");color:red}header{background:url("https://cdn.example/logo.png")}</style><main>教学内容</main>',
	);
	const result = inlineSelectedImage(source, png);
	assert.equal(result, source.replace("__SELECTED_IMAGE__", `data:image/png;base64,${png.toString("base64")}`));
	assert.throws(() => inlineSelectedImage(result, png), { code: "IMAGE_PLACEHOLDER_MUST_APPEAR_ONCE" });
	await fs.writeFile(path.join(root, "inline.html"), result);
	assert.equal((await checkHtml("inline.html", { workspace: root })).staticChecks, "passed");
});

test("inline rejects invalid images and duplicate placeholders", () => {
	const source = '<img src="__SELECTED_IMAGE__">';
	assert.throws(() => inlineSelectedImage(html(source), Buffer.from("bad")), { code: "IMAGE_INVALID" });
	assert.throws(() => inlineSelectedImage(html(source.repeat(2)), png), { code: "IMAGE_PLACEHOLDER_MUST_APPEAR_ONCE" });
});

test("CLI runs from installed path with spaces, exposes only check, rejects legacy commands", async (t) => {
	const root = await workspace(t);
	const installed = path.join(root, "skill with spaces");
	await fs.cp(fileURLToPath(new URL("../scripts", import.meta.url)), installed, { recursive: true });
	const invoke = (args) =>
		spawnSync(process.execPath, [path.join(installed, "webpage.mjs"), ...args], { cwd: root, encoding: "utf8" });
	assert.deepEqual(JSON.parse(invoke(["--help"]).stdout), {
		ok: true,
		commands: ["check"],
		documentation: "references/cli.md",
	});
	const removed = invoke(["upload-image", "--file", "scene.png"]);
	assert.equal(removed.status, 1);
	assert.equal(JSON.parse(removed.stdout).error, "COMMAND_UNKNOWN");
	for (const command of ["init", "draft", "build", "commit", "history", "restore", "add-image"]) {
		const result = invoke([command]);
		assert.equal(result.status, 1);
		assert.equal(JSON.parse(result.stdout).error, "COMMAND_UNKNOWN");
	}
	await fs.writeFile(path.join(root, "index.html"), html("<script>const value = 1;</script>"));
	const result = invoke(["check", "--file", "index.html"]);
	assert.equal(result.status, 0, result.stderr);
	assert.equal(JSON.parse(result.stdout).staticChecks, "passed");
	assert.equal(invoke(["check", "--file", "index.html", "--version", "old"]).status, 1);
});
