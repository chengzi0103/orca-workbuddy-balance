# WorkBuddy Credit Balance

[简体中文](README.md) · English

Shows your total remaining WorkBuddy credits in the **bottom-right status bar** in Orca. Once you sign in on the website, the balance refreshes about once a minute, even after you quit the WorkBuddy desktop app.

This is a community project and is unaffiliated with Tencent WorkBuddy or Orca.

## Install

Requires **macOS** and **Orca 1.4.291 or later**. Search for **WorkBuddy 积分余额** under **Settings → Plugins** in Orca, or run the following command.

```sh
orca plugin install chengzi0103/orca-workbuddy-balance
```

Review the permissions in Orca and confirm to enable the plugin.

## Enable background refresh

1. Create an isolated browser profile in Orca named **WorkBuddy 积分**. Use this exact name.
2. In that profile, open [WorkBuddy Plans & Usage](https://www.workbuddy.cn/profile/plans-usage) and sign in to your WorkBuddy account.
3. Keep that one usage tab open. You can switch back to chat and quit the WorkBuddy desktop app.

You can also use the Orca CLI and `jq` for the first two steps. Run `orca worktree list` to find your workspace selector and replace `<workspace-selector>` below.

```sh
profile_id=$(orca tab profile create --label 'WorkBuddy 积分' --scope isolated --json | jq -er '.result.profile.id')
orca tab create --profile "$profile_id" --worktree '<workspace-selector>' \
  --url 'https://www.workbuddy.cn/profile/plans-usage' --focus
```

If the website is unavailable, the plugin can read the balance shown under **Settings → Plans & Credits** in the WorkBuddy desktop app. If both sources are unavailable, the status bar marks the saved balance with **上次** (last read). If the website session expires, sign in again in the same tab.

## Use CodeBuddy in Orca chat (optional)

Orca has a built-in CodeBuddy integration. The CLI sign-in enables chat, and the website sign-in above enables balance refresh. [Supported Orca agents](https://orca.dev/docs/agents/supported)

1. Install Tencent's official CLI on the computer running Orca. Installation via npm requires Node.js 18.20 or later. [CodeBuddy CLI installation guide](https://www.codebuddy.ai/docs/cli/installation)

   ```sh
   npm install -g @tencent-ai/codebuddy-code
   codebuddy --version
   ```

2. Run `codebuddy` in your Orca workspace terminal and sign in to your WorkBuddy account when prompted. If you already have the CLI open, enter `/login`.
3. Choose **CodeBuddy** when creating a chat in Orca. Available models depend on your account and region. If **Hy4 flash free** (`hy4flash-free`) appears in the model picker, you can select it. You can also use `/model` in the CodeBuddy CLI to see the models available to your account.

If Orca does not detect CodeBuddy, check that `codebuddy --version` works from your Orca workspace terminal, then restart Orca.

## Permissions and data

Orca labels plugins that run a separate Node.js process as **Full access**. This plugin uses the Orca CLI to make a read-only, same-origin balance request from the designated WorkBuddy tab or to read the desktop usage screen through accessibility. The sign-in session stays in the browser. The plugin saves the last balance and the time it was read on your computer. Changes to the website or its unversioned usage endpoint may affect refresh.

Licensed under the [MIT License](LICENSE).
