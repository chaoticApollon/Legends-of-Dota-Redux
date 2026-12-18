const fs = require("fs-extra");
const path = require("path");
const { findSteam, findSteamAppByName, SteamNotFoundError } = require("find-steam-app");
const packageJson = require("../package.json");

module.exports.getAddonName = () => {
	if (!/^[a-z][\d_a-z]+$/.test(packageJson.name)) {
		throw new Error(
			"Addon name may consist only of lowercase characters, digits, and underscores " +
				"and should start with a letter. Edit `name` field in `package.json` file.",
		);
	}

	return packageJson.name;
};

async function findDotaFromLibraryFolders() {
	const steamPath = await findSteam();
	if (!steamPath) {
		return undefined;
	}

	const mainSteamApps = path.join(steamPath, "steamapps");
	const candidates = [mainSteamApps];
	const libraryFoldersPath = path.join(mainSteamApps, "libraryfolders.vdf");

	if (fs.existsSync(libraryFoldersPath)) {
		const content = await fs.readFile(libraryFoldersPath, "utf8");
		const patterns = [/"path"\s+"([^"]+)"/g, /"\d+"\s+"([^"]+)"/g];
		for (const regex of patterns) {
			let match;
			while ((match = regex.exec(content)) !== null) {
				const libPath = match[1].replace(/\\\\/g, "\\");
				const steamAppsDir = path.join(libPath, "steamapps");
				if (!candidates.includes(steamAppsDir)) {
					candidates.push(steamAppsDir);
				}
			}
		}
	}

	for (const steamAppsDir of candidates) {
		const dotaCandidate = path.join(steamAppsDir, "common", "dota 2 beta");
		if (fs.existsSync(dotaCandidate)) {
			return dotaCandidate;
		}
	}

	return undefined;
}

module.exports.getDotaPath = async () => {
	if (process.env.DOTA_PATH && fs.existsSync(process.env.DOTA_PATH)) {
		return process.env.DOTA_PATH;
	}

	try {
		const found = await findSteamAppByName("dota 2 beta");
		if (found) {
			return found;
		}
	} catch (error) {
		if (error instanceof SteamNotFoundError) {
			return undefined;
		}
	}

	return await findDotaFromLibraryFolders();
};
