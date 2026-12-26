# Sub-Store Quantumult X 重写（带 MitM 主机名）
# 用法：上传 GitHub 后，把 raw 链接加到圈X「重写 -> 重写规则 -> 添加订阅」，
# 资源解析器保持关闭，勾选启用，重启圈X 后打开 https://sub.store
hostname=sub.store

^https?:\/\/sub\.store\/((download)|api\/(preview|sync|(utils\/node-info))) url script-analyze-echo-response https://github.com/sub-store-org/Sub-Store/releases/latest/download/sub-store-1.min.js
^https?:\/\/sub\.store url script-analyze-echo-response https://github.com/sub-store-org/Sub-Store/releases/latest/download/sub-store-0.min.js
