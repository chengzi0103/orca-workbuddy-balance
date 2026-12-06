# WorkBuddy 积分余额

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

也可以用 Orca CLI 完成前两步。运行 `orca worktree list` 获取工作区选择器，把示例中的 `<工作区选择器>` 换成实际值。

```sh
profile_id=$(orca tab profile create --label 'WorkBuddy 积分' --scope isolated --json | jq -er '.result.profile.id')
orca tab create --profile "$profile_id" --worktree '<工作区选择器>' \
  --url 'https://www.workbuddy.cn/profile/plans-usage' --focus
```

如果网页不可用，插件也可以读取 WorkBuddy 桌面端「设置 → 套餐与积分」上显示的余额。两个来源都不可用时，状态栏将保留的余额标为「上次」。网页会话过期时，在同一标签页重新登录即可。

## 权限和数据

Orca 将运行独立 Node.js 进程的插件标为「Full access」。本插件使用 Orca CLI 向指定的 WorkBuddy 标签页发起同源只读余额请求，或通过辅助功能读取桌面端的积分页面。登录会话保留在浏览器中。插件只在本机保存最近一次的余额数值和读取时间。官网用量接口没有公开版本承诺，页面或接口变更可能影响刷新。

许可证为 [MIT](LICENSE)。
