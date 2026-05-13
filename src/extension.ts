import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import * as https from 'https';

interface Credentials {
	claudeAiOauth?: {
		accessToken: string;
		expiresAt: number;
	};
}

interface UsagePeriod {
	utilization: number | null;
	resets_at?: string;
}

interface UsageResponse {
	five_hour?: UsagePeriod | null;
	seven_day?: UsagePeriod | null;
}

let statusBarItem: vscode.StatusBarItem;

export function activate(context: vscode.ExtensionContext) {
	statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
	context.subscriptions.push(statusBarItem);

	updateUsageData();
	const intervalId = setInterval(updateUsageData, 60_000);
	context.subscriptions.push({ dispose: () => clearInterval(intervalId) });

	statusBarItem.show();
}

async function updateUsageData() {
	const credentials = readCredentials();

	if (!credentials?.claudeAiOauth?.accessToken) {
		statusBarItem.text = `$(key) Claude: Sin auth`;
		statusBarItem.tooltip = 'No se encontraron credenciales en ~/.claude/.credentials.json';
		return;
	}

	const { accessToken, expiresAt } = credentials.claudeAiOauth;

	if (Date.now() > expiresAt) {
		statusBarItem.text = `$(key) Claude: Token expirado`;
		statusBarItem.tooltip = 'Reinicia Claude Code para renovar el token';
		return;
	}

	try {
		const usage = await fetchUsage(accessToken);

		if (!usage) {
			statusBarItem.text = `$(error) Claude: Error API`;
			return;
		}

		const fiveHour = usage.five_hour?.utilization ?? null;
		const sevenDay = usage.seven_day?.utilization ?? null;

		const pct = fiveHour != null ? Math.round(fiveHour) : null;
		const icon = pct == null ? '$(pulse)' : pct >= 90 ? '$(error)' : pct >= 70 ? '$(warning)' : '$(pulse)';

		statusBarItem.text = pct != null ? `${icon} Claude: ${pct}%` : `$(pulse) Claude: OK`;

		const lines: string[] = ['Uso de Claude (ventana de 5h):'];
		if (fiveHour != null) {
			const reset = usage.five_hour?.resets_at
				? new Date(usage.five_hour.resets_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
				: '?';
			lines.push(`  5h:  ${Math.round(fiveHour)}%  (reset: ${reset})`);
		}
		if (sevenDay != null) {
			lines.push(`  7d:  ${Math.round(sevenDay)}%`);
		}
		statusBarItem.tooltip = lines.join('\n');
	} catch {
		statusBarItem.text = `$(error) Claude: Error`;
	}
}

function readCredentials(): Credentials | null {
	try {
		const credFile = path.join(os.homedir(), '.claude', '.credentials.json');
		if (!fs.existsSync(credFile)) { return null; }
		return JSON.parse(fs.readFileSync(credFile, 'utf-8')) as Credentials;
	} catch {
		return null;
	}
}

function fetchUsage(accessToken: string): Promise<UsageResponse | null> {
	return new Promise((resolve) => {
		const req = https.request(
			{
				hostname: 'api.anthropic.com',
				path: '/api/oauth/usage',
				method: 'GET',
				headers: {
					'Authorization': `Bearer ${accessToken}`,
					'Content-Type': 'application/json',
				},
				timeout: 5000,
			},
			(res) => {
				let body = '';
				res.on('data', (chunk: Buffer) => { body += chunk.toString(); });
				res.on('end', () => {
					try { resolve(JSON.parse(body) as UsageResponse); }
					catch { resolve(null); }
				});
			}
		);
		req.on('error', () => resolve(null));
		req.on('timeout', () => { req.destroy(); resolve(null); });
		req.end();
	});
}

export function deactivate() { }
