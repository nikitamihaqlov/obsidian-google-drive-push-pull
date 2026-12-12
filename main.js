const { Plugin, PluginSettingTab, Setting } = require("obsidian");

class GoogleDrivePushPull extends Plugin {
	onload() {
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

	push() {}

	pull() {}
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
					.setValue("")
					.onChange(async (value) => {}),
			);

		new Setting(itemsEl)
			.setName("Client Secret")
			.setDesc("OAuth 2.0 Client Secret from Google Cloud Console")
			.addText((text) => {
				text.inputEl.type = "password";
				text
					.setPlaceholder("Enter Client Secret")
					.setValue("")
					.onChange(async (value) => {});
			});

		new Setting(itemsEl)
			.setName("Refresh Token")
			.setDesc("Long-lived Refresh Token from Google OAuth 2.0 Playground")
			.addText((text) => {
				text.inputEl.type = "password";
				text
					.setPlaceholder("Enter Refresh Token")
					.setValue("")
					.onChange(async (value) => {});
			});
	}
}

module.exports = GoogleDrivePushPull;
