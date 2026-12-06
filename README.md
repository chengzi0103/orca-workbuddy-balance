# WorkBuddy 积分余额

简体中文 · [English](README.en.md)

在 Orca **右下角状态栏**显示 WorkBuddy 的总剩余积分。网页版登录后，约每分钟刷新一次，可以退出 WorkBuddy 桌面端。

本项目由社区维护，与腾讯 WorkBuddy 和 Orca 官方无隶属关系。

## 安装

需要 **macOS** 和 **Orca 1.4.291 或更新版本**。在 Orca 的「设置 → 插件」中搜索 **WorkBuddy 积分余额**，也可以在终端运行：

```sh
orca plugin install chengzi0103/orca-workbuddy-balance
```

Orca 会显示安装权限，确认后即可启用。

## 开启后台刷新

1. 在 Orca 浏览器中创建一个独立的浏览器配置文件，名称设为 **WorkBuddy 积分**。
2. 使用该配置文件打开 [WorkBuddy 套餐与用量](https://www.workbuddy.cn/profile/plans-usage)，登录自己的 WorkBuddy 账号。
3. 保留这一个用量标签页。可以切回聊天，也可以退出 WorkBuddy 桌面端。

也可以用 Orca CLI 和 `jq` 完成前两步。运行 `orca worktree list` 获取工作区选择器，把示例中的 `<工作区选择器>` 换成实际值。

```sh
profile_id=$(orca tab profile create --label 'WorkBuddy 积分' --scope isolated --json | jq -er '.result.profile.id')
orca tab create --profile "$profile_id" --worktree '<工作区选择器>' \
  --url 'https://www.workbuddy.cn/profile/plans-usage' --focus
```

如果网页不可用，插件也可以读取 WorkBuddy 桌面端「设置 → 套餐与积分」上显示的余额。两个来源都不可用时，状态栏将保留的余额标为「上次」。网页会话过期时，在同一标签页重新登录即可。

## 在 Orca 聊天中使用 CodeBuddy（可选）

Orca 内置了 CodeBuddy 聊天接入。CLI 登录用于聊天，前面的网页登录用于积分刷新。[Orca 支持的 Agent](https://orca.dev/docs/agents/supported)

1. 在运行 Orca 的电脑上安装腾讯官方 CLI。使用 npm 安装需要 Node.js 18.20 或更新版本。[WorkBuddy Code CLI 安装指南](https://www.codebuddy.cn/docs/cli/installation)

   ```sh
   npm install -g @tencent-ai/codebuddy-code
   codebuddy --version
   ```

2. 在自己的 Orca 工作区终端运行 `codebuddy`，按提示用自己的 WorkBuddy 账号登录。若已经进入 CLI 会话，可输入 `/login`。
3. 在 Orca 新建聊天时选择 **CodeBuddy**。可用模型取决于账号和地区。若模型列表显示 **Hy4 flash free**（`hy4flash-free`），即可选择它。也可以在 CodeBuddy CLI 用 `/model` 查看账号可用的模型。

如果 Orca 没有检测到 CodeBuddy，先在 Orca 工作区终端确认 `codebuddy --version` 能运行，再重启 Orca。

## 权限和数据

Orca 将运行独立 Node.js 进程的插件标为「Full access」。本插件使用 Orca CLI 向指定的 WorkBuddy 标签页发起同源只读余额请求，或通过辅助功能读取桌面端的积分页面。登录会话保留在浏览器中。插件只在本机保存最近一次的余额数值和读取时间。官网用量接口没有公开版本承诺，页面或接口变更可能影响刷新。

许可证为 [MIT](LICENSE)。
