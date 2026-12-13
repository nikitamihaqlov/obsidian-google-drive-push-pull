const {
	Notice,
	Plugin,
	PluginSettingTab,
	Setting,
	requestUrl,
} = require("obsidian");

const DEFAULT_SETTINGS = {
	clientId: "",
	clientSecret: "",
	refreshToken: "",
};

class GoogleDrivePushPull extends Plugin {
	async onload() {
		this.isSyncing = false;

		await this.loadSettings();
		this.addSettingTab(new GoogleDrivePushPullSettingTab(this.app, this));

		this.addCommand({
			id: "push",
			name: "Push",
			callback: () => {
				this.push();
			},
		});
		this.addCommand({
			id: "pull",
			name: "Pull",
			callback: () => {
				this.pull();
			},
		});

		this.addRibbonIcon("cloud-upload", "Google Drive: Push", () => {
			this.push();
		});
		this.addRibbonIcon("cloud-download", "Google Drive: Pull", () => {
			this.pull();
		});
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	async getAccessToken() {
		const response = await requestUrl({
			url: "https://oauth2.googleapis.com/token",
			method: "POST",
			headers: {
				"Content-Type": "application/x-www-form-urlencoded",
			},
			body: new URLSearchParams({
				client_id: this.settings.clientId,
				client_secret: this.settings.clientSecret,
				grant_type: "refresh_token",
				refresh_token: this.settings.refreshToken,
			}).toString(),
		});

		return response.json.access_token;
	}

	async sync(action, callback) {
		if (this.isSyncing) {
			new Notice(`Google Drive: Already ${action.toLowerCase()}ing`);
			return;
		}

		this.isSyncing = true;
		const notice = new Notice("Google Drive: Authenticating...", 0);

		try {
			const { clientId, clientSecret, refreshToken } = this.settings;
			if (!clientId || !clientSecret || !refreshToken) {
				throw Error("Missing credentials");
			}

			const accessToken = await this.getAccessToken();
			notice.setMessage(
				`Google Drive: ${action.charAt(0).toUpperCase() + action.slice(1)}ing...`,
			);
			await callback(accessToken);
			notice.hide();
			new Notice(
				`Google Drive: ${action.charAt(0).toUpperCase() + action.slice(1)} completed`,
			);
		} catch (e) {
			notice.hide();
			console.log("[Google Drive Push & Pull]", e);
			new Notice(
				`Google Drive: ${action.charAt(0).toUpperCase() + action.slice(1)} failed with "${e.message}"`,
			);
		} finally {
			this.isSyncing = false;
		}
	}

	push() {
		return this.sync("push", async (accessToken) => {});
	}

	pull() {
		return this.sync("pull", async (accessToken) => {});
	}
}

class GoogleDrivePushPullSettingTab extends PluginSettingTab {
	constructor(app, plugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display() {
		const { containerEl } = this;
		containerEl.empty();

		const groupEl = containerEl.createDiv({ cls: "setting-group" });
		const itemsEl = groupEl.createDiv({ cls: "setting-items" });

		new Setting(itemsEl)
			.setName("Client ID")
			.setDesc("OAuth 2.0 Client ID from Google Cloud Console")
			.addText((text) =>
				text
					.setPlaceholder("Enter Client ID")
					.setValue(this.plugin.settings.clientId)
					.onChange(async (value) => {
						this.plugin.settings.clientId = value.trim();
						await this.plugin.saveSettings();
					}),
			);

		new Setting(itemsEl)
			.setName("Client Secret")
			.setDesc("OAuth 2.0 Client Secret from Google Cloud Console")
			.addText((text) => {
				text.inputEl.type = "password";
				text
					.setPlaceholder("Enter Client Secret")
					.setValue(this.plugin.settings.clientSecret)
					.onChange(async (value) => {
						this.plugin.settings.clientSecret = value.trim();
						await this.plugin.saveSettings();
					});
			});

		new Setting(itemsEl)
			.setName("Refresh Token")
			.setDesc("Long-lived Refresh Token from Google OAuth 2.0 Playground")
			.addText((text) => {
				text.inputEl.type = "password";
				text
					.setPlaceholder("Enter Refresh Token")
					.setValue(this.plugin.settings.refreshToken)
					.onChange(async (value) => {
						this.plugin.settings.refreshToken = value.trim();
						await this.plugin.saveSettings();
					});
			});
	}
}

module.exports = GoogleDrivePushPull;
