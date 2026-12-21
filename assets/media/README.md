# 演示素材目录

以后把每个项目的演示截图和视频放在对应的子目录里：

```text
assets/media/nearby/   附近的人
assets/media/fuyao/    扶摇咨询
assets/media/mall/     商城项目
```

建议：

- 文件名用英文、数字、短横线：`01-nearby-list.jpg`、`demo.mp4`。
- 截图最多 3 张；视频 1 个，建议 MP4（H.264），16:9。
- 图片/视频尽量先用工具压缩，再放进仓库；GitHub 单文件上限 100MB。
- 填路径时使用 `./assets/media/<项目>/<文件名>` 这样的相对路径，不要以 `/` 开头。
- 当前 `projects-data.js` 的 `media.screenshots` 为 `[]`、`media.video` 为 `null`，页面会显示统一占位卡；填入后自动替换成真实内容。

示例：见根目录的 [README.md](../../README.md#补充演示截图和视频)。
