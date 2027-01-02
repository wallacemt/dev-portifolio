import type { LegalText } from "./types";

export const zhLegal: LegalText = {
  title: "隐私与使用条款",
  description: "说明我如何处理表单提交的信息，以及本网站的使用规则。",
  summaryTitle: "简要说明",
  summary: [
    {
      title: "我收到什么",
      text: "我会收到表单内容和浏览所需的技术信息。部分访问会记录屏幕活动，但输入框文字会被遮蔽。",
    },
    {
      title: "保存多久",
      text: "联系信息保存12个月；若成为项目，可再延长12个月。审核通过的留言会公开，直到你提出删除请求。",
    },
    {
      title: "与谁共享",
      text: "我使用服务来保护和交付网站、存储数据、发送邮件及翻译审核通过的留言。我不出售数据，也不用于广告。",
    },
    {
      title: "如何删除",
      text: "你可以通过邮件请求查阅、更正或删除信息。",
    },
  ],
  effectiveLabel: "生效日期：",
  emailAction: "通过邮件申请查阅或删除",
  emailSubject: "关于个人信息的请求",
  indexTitle: "本页目录",
  sections: [
    {
      id: "controller",
      title: "谁负责处理你的信息",
      blocks: [
        {
          kind: "text",
          text: "Wallace Santana 是居住在巴西巴伊亚州萨尔瓦多的个人开发者。我是信息处理负责人，决定如何使用信息，并负责回复你的请求。",
        },
        {
          kind: "email",
          label: "通过邮件联系我",
        },
      ],
    },
    {
      id: "contact",
      title: "联系表单",
      blocks: [
        {
          kind: "facts",
          items: [
            {
              term: "信息",
              text: "姓名、邮箱、公司（选填）、你选择该渠道时的 WhatsApp、服务、说明、阶段、期限、预算范围、平台、材料和集成需求。职位邀约还包括职位链接和留言。我会自动记录语言、提交页面、来源网站和营销参数（utm）。",
            },
            {
              term: "用途",
              text: "阅读并回复你的请求、准备方案或沟通职位机会。",
            },
            {
              term: "法律依据",
              text: "合同前的初步程序（巴西《个人数据保护法》LGPD 第7条第V项，应你的请求进行）。职位沟通基于正当利益（第7条第IX项）。",
            },
            {
              term: "保存期限",
              text: "姓名、邮箱、电话、公司和自由文本会在数据库中加密，并在提交12个月后自动删除。如果发展为项目，我可以再延长12个月。",
            },
          ],
        },
        {
          kind: "text",
          text: "联系内容通知会发送到我的邮箱。你也可能收到确认邮件。这些邮件副本不会自动清理；收到删除请求后我会删除。",
        },
        {
          kind: "text",
          text: "联系草稿只保存在你的浏览器（sessionStorage）中，直到提交或关闭标签页。",
        },
      ],
    },
    {
      id: "reviews",
      title: "留言",
      blocks: [
        {
          kind: "facts",
          items: [
            {
              term: "信息",
              text: "姓名、留言、关系、身份（开发者或个人）、所选图案和颜色。职位、公司和链接为选填。我也会记录语言和同意日期。",
            },
            {
              term: "用途",
              text: "接收留言，并在我审核通过后发布。仅审核通过后，留言和职位信息会发送至 OpenRouter 翻译。姓名和链接不会发送，原文仍会保留。",
            },
            {
              term: "法律依据",
              text: "你的同意（巴西《个人数据保护法》LGPD 第7条第I项）。你可以随时撤回。审核通过前不会公开；通过后，姓名、职位、链接和留言会公开。",
            },
            {
              term: "保存期限",
              text: "没有自动删除期限。留言会保留至你提出删除请求或由我删除。",
            },
          ],
        },
      ],
    },
    {
      id: "security",
      title: "安全与滥用防范",
      blocks: [
        {
          kind: "heading",
          text: "验证",
        },
        {
          kind: "text",
          text: "Cloudflare Turnstile 用于联系表单和我的管理后台登录。验证时 Cloudflare 会收到你的 IP 和浏览器数据。",
        },
        {
          kind: "heading",
          text: "提交限制",
        },
        {
          kind: "text",
          text: "为限制提交次数，我会将由 IP 派生的代码保存最多24小时；联系表单还会使用由邮箱派生的代码。IP 本身不会与留言一起保存。为保护表单并防止滥用，我依据巴西《个人数据保护法》LGPD 第7条第IX项的正当利益处理这些信息。",
        },
      ],
    },
    {
      id: "browsing",
      title: "浏览与统计",
      blocks: [
        {
          kind: "heading",
          text: "统计",
        },
        {
          kind: "text",
          text: "我在自己的服务器上运行 Umami，不使用 Cookie，记录浏览页面、来源、国家、设备类型和浏览器。为了解网站使用情况，我依据巴西《个人数据保护法》LGPD 第7条第IX项的正当利益处理这些信息。",
        },
        {
          kind: "heading",
          text: "屏幕记录",
        },
        {
          kind: "text",
          text: "约15%的访问还会记录点击、滚动和屏幕，最长5分钟，用于发现使用问题。输入框中的文字会被遮蔽。浏览器的“请勿跟踪”设置可能无法阻止这些记录；屏蔽 analytics.wallacedev.com.br 可以阻止记录，网站仍可正常使用。此处理基于 LGPD 第7条第IX项的正当利益。",
        },
        {
          kind: "heading",
          text: "按国家选择语言",
        },
        {
          kind: "text",
          text: "如果你打开首页或短链接时尚未选择语言，IP 会发送至 ipapi.co，以估算国家并选择语言。为显示合适的语言，我依据 LGPD 第7条第IX项的正当利益进行此处理。",
        },
        {
          kind: "heading",
          text: "Cookie 与浏览器存储",
        },
        {
          kind: "facts",
          items: [
            {
              term: "preferredLanguage",
              text: "保存所选语言30天。",
            },
            {
              term: "languageManuallySet",
              text: "标记手动选择语言，保存30天。",
            },
            {
              term: "收音机偏好",
              text: "保存在 sessionStorage 中。",
            },
            {
              term: "已看过开场",
              text: "保存在 sessionStorage 中。",
            },
          ],
        },
        {
          kind: "heading",
          text: "视频",
        },
        {
          kind: "text",
          text: "嵌入视频来自 YouTube，并遵循其规则。",
        },
      ],
    },
    {
      id: "partners",
      title: "信息处理服务",
      blocks: [
        {
          kind: "facts",
          items: [
            {
              term: "Cloudflare",
              text: "保护并交付网站。联系表单和后台登录使用 Turnstile 时会收到你的 IP 和浏览器数据。",
            },
            {
              term: "MongoDB Atlas",
              text: "保存通过表单提交的信息，包括联系个人信息和留言。",
            },
            {
              term: "Resend",
              text: "发送联系邮件。会收到发送邮件所需的信息，包括请求内容和邮箱地址。",
            },
            {
              term: "OpenRouter",
              text: "翻译审核通过的留言。只收到留言和职位信息，不会收到姓名或链接。",
            },
            {
              term: "ipapi.co",
              text: "帮助根据国家选择语言。你在未选择语言时打开首页或短链接，它会收到你的 IP。",
            },
          ],
        },
        {
          kind: "text",
          text: "这些服务可能在巴西境外处理信息。我不出售数据，也不将其用于广告。",
        },
      ],
    },
    {
      id: "rights",
      title: "你的权利",
      blocks: [
        {
          kind: "text",
          text: "根据巴西《个人数据保护法》LGPD，你可以：",
        },
        {
          kind: "list",
          items: ["确认我是否处理你的信息并查阅信息。", "更正不完整、不准确或过时的信息。", "请求删除信息并撤回同意。", "申请数据可携带。", "了解信息共享对象。", "反对信息处理。"],
        },
        {
          kind: "text",
          text: "我会在15天内回复。也可能请你使用表单中填写的同一邮箱联系。",
        },
        {
          kind: "email",
          label: "请发送邮件至",
        },
        {
          kind: "anpd",
          label: "ANPD（巴西国家数据保护局）",
          url: "https://www.gov.br/anpd",
        },
      ],
    },
    {
      id: "terms",
      title: "使用条款",
      blocks: [
        {
          kind: "heading",
          text: "联系请求",
        },
        {
          kind: "text",
          text: "提交请求免费，也不会构成合同。网站上的工期和价格仅为估算，只有双方接受的提案才有效。请提供真实且属于你本人的信息。不要发送密码、证件或敏感信息。",
        },
        {
          kind: "heading",
          text: "留言",
        },
        {
          kind: "text",
          text: "请分享真实经历，不要包含侮辱、广告或他人的信息。我可以拒绝发布或删除留言，但不会改变原意。文字仍归作者所有；作者免费授权我在网站上发布和翻译，直至提出删除请求。",
        },
        {
          kind: "heading",
          text: "网站内容",
        },
        {
          kind: "text",
          text: "除非另有说明，网站文字、绘画和艺术作品归我所有。外部链接适用其自身规则。",
        },
        {
          kind: "heading",
          text: "可用性与法律",
        },
        {
          kind: "text",
          text: "网站可能变更或暂时无法访问。适用巴西法律。",
        },
      ],
    },
    {
      id: "changes",
      title: "本页变更",
      blocks: [
        {
          kind: "text",
          text: "如本政策有变更，我会在本页发布新版本和生效日期。",
        },
      ],
    },
  ],
};
