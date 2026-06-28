import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "使用文档 - 汤臣一品社区平台",
  description: "汤臣一品社区平台新用户快速上手指南",
};

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <h1 className="text-lg font-bold flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">汤</span>
            汤臣一品社区平台 · 使用文档
          </h1>
          <Link
            href="/login"
            className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            登录平台
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* 目录 */}
        <nav className="mb-10 p-5 rounded-2xl bg-card border border-border">
          <h2 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wider">目录</h2>
          <ol className="grid sm:grid-cols-2 gap-1.5 text-sm list-decimal pl-5 marker:text-muted-foreground">
            <li><a href="#overview" className="text-primary hover:underline">平台简介</a></li>
            <li><a href="#register" className="text-primary hover:underline">注册账号</a></li>
            <li><a href="#login" className="text-primary hover:underline">登录</a></li>
            <li><a href="#home" className="text-primary hover:underline">首页</a></li>
            <li><a href="#forum" className="text-primary hover:underline">贴吧：发帖与评论</a></li>
            <li><a href="#market" className="text-primary hover:underline">二手交易：发布与管理</a></li>
            <li><a href="#votes" className="text-primary hover:underline">社区投票</a></li>
            <li><a href="#groups" className="text-primary hover:underline">群组与群聊</a></li>
            <li><a href="#chat" className="text-primary hover:underline">群聊：消息/图片/表情</a></li>
            <li><a href="#announcements" className="text-primary hover:underline">社区公告</a></li>
            <li><a href="#profile" className="text-primary hover:underline">个人中心：邀请/密码</a></li>
            <li><a href="#roles" className="text-primary hover:underline">角色与权限</a></li>
            <li><a href="#faq" className="text-primary hover:underline">常见问题</a></li>
          </ol>
        </nav>

        {/* 1. 平台简介 */}
        <Section id="overview" title="一、平台简介" icon="🏠">
          <p>
            汤臣一品社区平台是专为汤臣一品业主打造的内部社区系统，集成了<strong>贴吧讨论、二手交易、社区投票、实时群聊、公告通知</strong>等功能。
            所有居民通过邀请码注册，确保社区成员的真实性。
          </p>
          <p className="mt-3">
            访问地址：<code className="px-1.5 py-0.5 rounded bg-muted text-primary text-sm">http://124.223.24.154:8080</code>
          </p>
          <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
            <p className="text-sm">
              <strong>快速开始：</strong>新用户请先找已注册的邻居获取邀请链接 →
              点击链接进入注册页 → 填写信息完成注册 → 登录即可使用所有功能。
            </p>
          </div>
        </Section>

        {/* 2. 注册 */}
        <Section id="register" title="二、注册账号" icon="✍️">
          <Callout type="warning">
            注册必须通过<strong>邀请链接</strong>进入，不能直接访问注册页。邀请链接由已注册的邻居在「个人中心」生成，24 小时内有效。
          </Callout>
          <Steps>
            <Step n={1}>找已注册的邻居，请ta在「个人中心」生成邀请链接并发给你。</Step>
            <Step n={2}>点击邀请链接（形如 <code className="text-primary">http://124.223.24.154:8080/register?code=XXXXXXXX</code>），进入注册页。</Step>
            <Step n={3}>填写以下信息：
              <ul className="mt-2 space-y-1 ml-4 list-disc marker:text-muted-foreground">
                <li><strong>昵称</strong>：2–12 字，平台内<strong>唯一不可重复</strong>，注册后可在个人中心每月修改一次</li>
                <li><strong>账号</strong>：4–8 位，首位字母，字母+数字组合（用于登录）</li>
                <li><strong>密码</strong>：至少 6 位</li>
                <li><strong>区域</strong>：B 区 或 C 区</li>
                <li><strong>楼栋</strong>：B 区 1–4 号楼；C 区 1–30 号楼</li>
                <li><strong>房号</strong>：4 位数字，如 <code className="text-primary">0803</code> 表示 08 层 03 室（后两位须 01–04）</li>
              </ul>
            </Step>
            <Step n={4}>确认房号预览（如 <code className="text-primary">B2-0803</code>）正确后，点击「注册」。</Step>
            <Step n={5}>注册成功后，2.5 秒自动跳转登录页，用刚注册的账号密码登录即可。</Step>
          </Steps>
          <Callout type="info">
            <strong>房号名额限制：</strong>每个房号最多注册 2 个账号。如果提示"该房号已满 2 个注册名额"，请联系管理员协调。
          </Callout>
        </Section>

        {/* 3. 登录 */}
        <Section id="login" title="三、登录" icon="🔑">
          <Steps>
            <Step n={1}>访问 <code className="text-primary">http://124.223.24.154:8080/login</code></Step>
            <Step n={2}>输入注册时的<strong>账号</strong>和<strong>密码</strong>（可点眼睛图标查看密码）。</Step>
            <Step n={3}>可选勾选「记住我（30 天内免登录）」——勾选后 30 天内无需重新登录；不勾选则 1 天后需重新登录。</Step>
            <Step n={4}>点击「登录」，成功后跳转到首页。</Step>
          </Steps>
          <Callout type="warning">
            没有邀请码？请联系已注册的邻居获取邀请链接。平台不开放自助注册。
          </Callout>
        </Section>

        {/* 4. 首页 */}
        <Section id="home" title="四、首页" icon="🏡">
          <p>登录后默认进入首页，包含以下内容：</p>
          <ul className="mt-3 space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li><strong>欢迎横幅</strong>：显示你的昵称和房号（仅自己可见，他人看不到你的房号）</li>
            <li><strong>4 个快捷入口</strong>：实时群聊、二手交易、社区投票、社区公告</li>
            <li><strong>最新公告</strong>：最近 3 条公告（含置顶）</li>
            <li><strong>社区统计</strong>：注册居民数、进行中投票数</li>
            <li><strong>进行中投票</strong>：最多 3 条，可点击直接参与</li>
          </ul>
          <p className="mt-3">左侧（移动端在顶部）是导航栏，可切换到贴吧、二手、投票、公告、群聊、个人中心等模块。</p>
        </Section>

        {/* 5. 贴吧 */}
        <Section id="forum" title="五、贴吧：发帖与评论" icon="💬">
          <H3>5.1 浏览帖子</H3>
          <p>进入「贴吧」可看到所有帖子，支持按 12 个分类筛选（生活闲聊、邻里互助、社区建议、活动组织、美食分享、宠物天地、运动健身、育儿交流、装修家居、数码科技、种植园艺、其他）。点击帖子卡片进入详情。</p>

          <H3>5.2 发布帖子</H3>
          <Steps>
            <Step n={1}>在贴吧列表页点击右上角「发布帖子」按钮。</Step>
            <Step n={2}>选择类型（讨论/求助/分享/活动/建议）和分类。</Step>
            <Step n={3}>填写标题和正文内容。</Step>
            <Step n={4}>可选上传最多 <strong>9 张图片</strong>，第一张作为封面图。</Step>
            <Step n={5}>右侧可实时预览帖子效果，确认后点击「发布帖子」。</Step>
          </Steps>

          <H3>5.3 评论与回复</H3>
          <ul className="space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li>在帖子详情页底部输入框直接评论，回车发送</li>
            <li>支持 <strong>4 层嵌套回复</strong>：可回复评论、回复回复、再回复</li>
            <li>回复时内容会自动加上「回复 @用户名」前缀</li>
            <li>可删除<strong>自己的评论</strong>；管理员/业委会可删除任何人的评论</li>
          </ul>

          <H3>5.4 编辑与删除帖子</H3>
          <p>只有帖子作者能看到「编辑」按钮。编辑模式可修改标题、正文、图片，也可删除整帖（需确认）。</p>
        </Section>

        {/* 6. 二手交易 */}
        <Section id="market" title="六、二手交易：发布与管理" icon="🛍️">
          <H3>6.1 浏览二手</H3>
          <p>进入「二手」可看到所有商品，支持按类型（出售/求购/置换）和 16 个分类筛选。已售商品会显示"已售出"标记。</p>

          <H3>6.2 发布二手信息</H3>
          <Steps>
            <Step n={1}>在二手列表页点击「发布信息」按钮。</Step>
            <Step n={2}>选择类型：出售 / 求购 / 置换。</Step>
            <Step n={3}>选择分类（家具、数码电器、服饰箱包等 16 类）。</Step>
            <Step n={4}>填写标题（必填）和描述（选填）。</Step>
            <Step n={5}>上传图片（最多 9 张，第一张为封面）。</Step>
            <Step n={6}>填写价格（选填）和联系方式（选填，如微信/手机号）。</Step>
            <Step n={7}>点击「发布信息」。</Step>
          </Steps>

          <H3>6.3 管理你的二手信息</H3>
          <p>在二手详情页，<strong>只有发布者</strong>能看到操作按钮：</p>
          <ul className="mt-2 space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li><strong>在售状态</strong>：可「编辑」「标记已售出」「下架」「删除」</li>
            <li><strong>已售/已下架</strong>：可「重新上架」「删除」</li>
          </ul>
          <Callout type="info">
            所有状态变更（标记已售、下架、重新上架、删除）都需要二次确认，避免误操作。
          </Callout>
        </Section>

        {/* 7. 投票 */}
        <Section id="votes" title="七、社区投票" icon="🗳️">
          <H3>7.1 参与投票</H3>
          <ul className="space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li>在「投票」列表查看所有投票，可按"进行中/已结束"筛选</li>
            <li>点击进入投票详情，查看标题、描述、选项、参与范围、截止时间</li>
            <li><strong>单选</strong>：点击选项切换选中；<strong>多选</strong>：可勾选多个</li>
            <li>选中后点击「提交投票」，确认后即生效</li>
            <li>提交后立即看到结果（每选项票数、百分比、进度条）</li>
          </ul>
          <Callout type="warning">
            <strong>投票提交后无法修改或撤销！</strong>请确认选择后再提交。
          </Callout>

          <H3>7.2 发起投票（仅管理员/业委会）</H3>
          <Steps>
            <Step n={1}>在投票列表页点击「发起投票」按钮（仅管理员/业委会可见）。</Step>
            <Step n={2}>填写标题（必填）、描述（选填）。</Step>
            <Step n={3}>选择类型：单选 或 多选。</Step>
            <Step n={4}>选择参与范围：全体居民 / 仅楼栋 / 仅业委会。</Step>
            <Step n={5}>设置截止时间（必须在未来）。</Step>
            <Step n={6}>添加选项（至少 2 个，最多 10 个），可增删。</Step>
            <Step n={7}>点击「发起投票」。</Step>
          </Steps>
          <Callout type="info">
            投票发布后，<strong>如果已有人参与，则不能再编辑</strong>选项和类型。创建者或管理员可删除投票。
          </Callout>
        </Section>

        {/* 8. 群组 */}
        <Section id="groups" title="八、群组与群聊" icon="👥">
          <H3>8.1 浏览与创建群组</H3>
          <ul className="space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li>进入「群组」可看到所有群组（名称、描述、成员数、公开/邀请制）</li>
            <li>点击「创建群组」可新建群组：填写名称、描述、选择公开或邀请制</li>
            <li>点击群组卡片进入详情，可看到成员列表</li>
          </ul>

          <H3>8.2 加入群组</H3>
          <p>有三种方式加入群组：</p>
          <ul className="mt-2 space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li><strong>方式一</strong>：在群组详情页点击「加入群组」按钮</li>
            <li><strong>方式二</strong>：进入「群聊」，点击左侧群组列表中的群组，会自动加入</li>
            <li><strong>方式三</strong>：点击他人分享的群组邀请链接（形如 <code className="text-primary">/join/群组ID</code>），自动加入并跳转群聊</li>
          </ul>

          <H3>8.3 退出与删除群组</H3>
          <ul className="space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li>成员可在群组详情页「退出群组」（需确认）</li>
            <li>群组创建者或管理员可「删除群组」（需确认，删除后不可恢复）</li>
          </ul>
        </Section>

        {/* 9. 群聊 */}
        <Section id="chat" title="九、群聊：消息/图片/表情" icon="💭">
          <p>进入「群聊」，左侧是群组列表，点击切换群组后即可聊天。</p>

          <H3>9.1 发送文字消息</H3>
          <ul className="space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li>在底部输入框输入文字</li>
            <li>按 <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border text-xs">Enter</kbd> 发送</li>
            <li>按 <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border text-xs">Shift</kbd> + <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border text-xs">Enter</kbd> 换行</li>
          </ul>

          <H3>9.2 发送图片</H3>
          <Steps>
            <Step n={1}>点击输入框左侧的「图片」按钮（📎 图标）</Step>
            <Step n={2}>选择本地图片（支持 jpg/png/webp/gif，最大 10MB）</Step>
            <Step n={3}>图片自动上传并发送到群聊</Step>
          </Steps>
          <p className="mt-2">点击聊天里的图片可放大预览，再点击关闭。</p>

          <H3>9.3 发送表情</H3>
          <Steps>
            <Step n={1}>点击输入框左侧的「表情」按钮（😺 图标）</Step>
            <Step n={2}>在弹出的面板顶部切换分类（表情/手势/心情/庆祝/物品/食物/活动/旅行，共 400+ 个）</Step>
            <Step n={3}>点击 emoji 即在<strong>光标位置</strong>插入，可连续选多个</Step>
            <Step n={4}>点击面板外任意处关闭</Step>
          </Steps>

          <H3>9.4 在线状态与实时性</H3>
          <ul className="space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li>消息通过 Socket.IO 实时推送，无需刷新</li>
            <li>聊天头部显示「已连接」状态和群组人数</li>
            <li>点击群名可打开群组信息弹窗（管理员可看到在线用户列表）</li>
          </ul>
        </Section>

        {/* 10. 公告 */}
        <Section id="announcements" title="十、社区公告" icon="📢">
          <H3>10.1 查看公告</H3>
          <ul className="space-y-1.5 ml-4 list-disc marker:text-muted-foreground">
            <li>在「公告」列表按分类筛选（业委会/物业/新闻/紧急）</li>
            <li>置顶公告会显示金色标记，排在最前</li>
            <li>紧急公告用红色标签突出显示</li>
            <li>点击公告查看详情，正文支持富文本格式</li>
          </ul>

          <H3>10.2 发布公告（仅管理员/业委会）</H3>
          <Steps>
            <Step n={1}>在公告列表页点击「发布公告」按钮（仅管理员/业委会可见）</Step>
            <Step n={2}>填写标题（必填）</Step>
            <Step n={3}>选择分类：业委会 / 物业 / 新闻 / 紧急</Step>
            <Step n={4}>可选「设为置顶」（置顶公告显示在最前）</Step>
            <Step n={5}>填写正文内容，<strong>支持 HTML 标签</strong>：
              <ul className="mt-1.5 ml-4 list-disc marker:text-muted-foreground">
                <li><code className="text-primary">&lt;p&gt;段落&lt;/p&gt;</code> 分段</li>
                <li><code className="text-primary">&lt;strong&gt;加粗&lt;/strong&gt;</code> 加粗文字</li>
              </ul>
            </Step>
            <Step n={6}>点击「发布公告」</Step>
          </Steps>
        </Section>

        {/* 11. 个人中心 */}
        <Section id="profile" title="十一、个人中心：邀请/密码" icon="👤">
          <p>进入「我的」可管理个人信息、邀请邻居、修改密码。</p>

          <H3>11.1 生成邀请链接</H3>
          <Steps>
            <Step n={1}>在个人中心找到「邀请链接 & 二维码」区域</Step>
            <Step n={2}>若无邀请码或已过期，点击「生成邀请链接」</Step>
            <Step n={3}>生成后可看到：
              <ul className="mt-1.5 ml-4 list-disc marker:text-muted-foreground">
                <li>邀请链接（点击「复制」按钮复制）</li>
                <li>邀请码（8 位字符）</li>
                <li>有效期倒计时（24 小时）</li>
                <li>二维码（可下载为 PNG 图片分享）</li>
              </ul>
            </Step>
            <Step n={4}>把链接或二维码发给邻居，ta 点击链接即可注册</Step>
          </Steps>
          <Callout type="info">
            邀请码 24 小时有效，<strong>不限制使用次数</strong>（多人可用同一邀请码注册）。点击「重新生成」会作废旧码。
          </Callout>

          <H3>11.2 查看已邀请的邻居</H3>
          <p>个人中心下方显示通过你的邀请码注册的所有邻居（昵称、注册日期）。为保护隐私，不显示对方的房号。</p>

          <H3>11.3 修改昵称</H3>
          <Steps>
            <Step n={1}>在个人中心下方「修改昵称」卡片查看当前昵称和距下次可改的天数</Step>
            <Step n={2}>输入新昵称（2–12 字，<strong>唯一不可重复</strong>）</Step>
            <Step n={3}>点击「更新昵称」，成功后刷新页面生效</Step>
          </Steps>
          <Callout type="warning">
            <strong>每月只能修改一次昵称。</strong>修改后 30 天内不能再改。昵称在平台内唯一，如与他人重复会提示"昵称已被占用"。
          </Callout>

          <H3>11.4 修改密码</H3>
          <Steps>
            <Step n={1}>在右侧「修改密码」区域输入当前密码</Step>
            <Step n={2}>输入新密码（至少 6 位，可点眼睛图标查看）</Step>
            <Step n={3}>点击「更新密码」</Step>
          </Steps>
        </Section>

        {/* 12. 角色权限 */}
        <Section id="roles" title="十二、角色与权限" icon="🛡️">
          <p>平台有 4 种角色，权限从高到低：</p>
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-2.5 border-b border-border">功能</th>
                  <th className="text-center p-2.5 border-b border-border">居民</th>
                  <th className="text-center p-2.5 border-b border-border">物业</th>
                  <th className="text-center p-2.5 border-b border-border">业委会</th>
                  <th className="text-center p-2.5 border-b border-border">管理员</th>
                </tr>
              </thead>
              <tbody>
                <PermissionRow feat="浏览所有内容" r c p a />
                <PermissionRow feat="发帖/评论/二手/群聊" r c p a />
                <PermissionRow feat="参与投票" r c p a />
                <PermissionRow feat="生成邀请码" r c p a />
                <PermissionRow feat="修改自己密码" r c p a />
                <PermissionRow feat="删除他人评论" c a />
                <PermissionRow feat="发起投票" c a />
                <PermissionRow feat="发布公告" c a />
                <PermissionRow feat="管理后台" a />
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground mt-2">✓ = 可用 · 空 = 不可用</p>
          <Callout type="info">
            注册默认是「居民」角色。如需升级为业委会或物业，请联系管理员在<strong>后台 → 用户管理</strong>中修改你的角色（管理员不能改自己的角色，也不能把别人提升为管理员）。
            <br /><br />
            <strong>管理后台</strong>仅管理员可进入，包含 5 个模块：<strong>用户管理</strong>（查看/搜索居民、调整角色、启用/禁用账号）、<strong>群组管理</strong>（查看所有群组及成员）、<strong>贴吧管理</strong>（查看/删除任意帖子）、<strong>二手管理</strong>（查看/删除任意二手信息）、<strong>分类管理</strong>（新增/编辑/删除贴吧与二手的类型和分类）。
          </Callout>
        </Section>

        {/* 13. FAQ */}
        <Section id="faq" title="十三、常见问题" icon="❓">
          <FAQ q="忘记密码怎么办？">
            <p>请联系管理员在后台重置，或让管理员通过其他方式帮你处理。平台暂不提供自助找回密码。</p>
          </FAQ>
          <FAQ q="邀请码过期了怎么办？">
            <p>邀请码 24 小时有效。过期的邀请码无法注册，请找邀请人重新生成一个（在「个人中心」点「重新生成」）。</p>
          </FAQ>
          <FAQ q="房号已经被注册满了怎么办？">
            <p>每个房号最多注册 2 个账号。如果名额已满，请联系管理员协调（可禁用旧账号释放名额）。</p>
          </FAQ>
          <FAQ q="发的帖子/二手能删除吗？">
            <p>可以。在帖子/二手详情页，作者会看到「编辑」按钮，进入编辑模式后可删除。删除后不可恢复。</p>
          </FAQ>
          <FAQ q="群聊图片发不出去/显示破图？">
            <p>请确认网络正常，图片不超过 10MB，格式为 jpg/png/webp/gif。如仍异常，请强制刷新浏览器（Ctrl+Shift+R）后重试。</p>
          </FAQ>
          <FAQ q="投票提交后发现选错了能改吗？">
            <p>不能。投票提交后<strong>无法修改或撤销</strong>，提交前请仔细确认。</p>
          </FAQ>
          <FAQ q="如何联系管理员？">
            <p>默认管理员账号：<code className="text-primary">admin</code> / <code className="text-primary">admin123</code>（首次部署后请立即修改密码）。居民可在群聊中 @ 管理员，或通过邻居引荐联系。</p>
          </FAQ>
        </Section>

        {/* 底部 */}
        <footer className="mt-16 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>汤臣一品社区平台 · 使用文档</p>
          <p className="mt-1">如有疑问请联系管理员或参考平台内公告</p>
        </footer>
      </main>
    </div>
  );
}

/* ============ 组件 ============ */

function Section({ id, title, icon, children }: { id: string; title: string; icon: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mb-12 scroll-mt-20">
      <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <span className="text-xl">{icon}</span>
        {title}
      </h2>
      <div className="space-y-3 leading-relaxed">{children}</div>
    </section>
  );
}

function H3({ children }: { children: React.ReactNode }) {
  return <h3 className="text-lg font-semibold mt-6 mb-2">{children}</h3>;
}

function Steps({ children }: { children: React.ReactNode }) {
  return <ol className="space-y-3 my-4">{children}</ol>;
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
        {n}
      </span>
      <div className="flex-1 pt-0.5">{children}</div>
    </li>
  );
}

function Callout({ type, children }: { type: "info" | "warning"; children: React.ReactNode }) {
  const styles = type === "warning"
    ? "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400"
    : "bg-blue-500/10 border-blue-500/30 text-blue-700 dark:text-blue-400";
  return (
    <div className={`p-4 rounded-xl border ${styles} text-sm my-4`}>
      {children}
    </div>
  );
}

function FAQ({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <div className="mb-4 p-4 rounded-xl bg-card border border-border">
      <p className="font-medium mb-2 flex items-start gap-2">
        <span className="text-primary flex-shrink-0">Q:</span>
        <span>{q}</span>
      </p>
      <div className="text-muted-foreground text-sm flex items-start gap-2">
        <span className="text-muted-foreground/60 flex-shrink-0">A:</span>
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}

function PermissionRow({ feat, r, c, p, a }: { feat: string; r?: boolean; c?: boolean; p?: boolean; a?: boolean }) {
  const Check = () => <span className="text-emerald-500">✓</span>;
  return (
    <tr className="hover:bg-muted/30">
      <td className="p-2.5 border-b border-border">{feat}</td>
      <td className="p-2.5 border-b border-border text-center">{r ? <Check /> : ""}</td>
      <td className="p-2.5 border-b border-border text-center">{p ? <Check /> : ""}</td>
      <td className="p-2.5 border-b border-border text-center">{c ? <Check /> : ""}</td>
      <td className="p-2.5 border-b border-border text-center">{a ? <Check /> : ""}</td>
    </tr>
  );
}
