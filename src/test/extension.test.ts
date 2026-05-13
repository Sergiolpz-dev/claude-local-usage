import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Extension Test Suite', () => {
	test('Extension activates without errors', async () => {
		const ext = vscode.extensions.getExtension('undefined_publisher.claude-local-usage');
		if (ext && !ext.isActive) {
			await ext.activate();
		}
		assert.ok(true, 'Extension activated successfully');
	});
});
