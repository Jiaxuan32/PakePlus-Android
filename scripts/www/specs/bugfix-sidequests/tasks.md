# 任务清单（bugfix-sidequests）

- [x] T1 `js/story.js`：`SIDE.cut` 标题去掉重复「支线 ·」，改为 `c.no+' · '+c.n`
- [x] T2 `js/map.js`：`SCENES.draw` 在 `else{ // cliff` 前新增 `else if(id==='home')` 安全屋内景分支
- [x] T3 `js/story.js`：支线四结尾三处 `'zhengjiao'` 场景改为 `'cliff'`（1524/1540/1551 行）
- [x] T4 `js/story.js`：修正 `STORY.side[3].tip` 与对应 `SHOOT.start` 的 `obj` 文案
- [x] T5 `js/story.js`：修正 `STORY.side[4].tip` 中「两场枪战之间不能回血」的不实描述
- [x] T6 `js/story.js`：支线二 `askChoice` 问句改为「今晚怎么动手？」
- [x] T7 验证：`node --check` 全部 js；无头 Edge 冒烟（49 段 / 550 拍点、0 非法 step、0 非法角色、无 JS 异常）
- [x] T8 清理临时文件：`_boot.html`、`_flow.html` 及本轮新临时文件
