import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/server/prisma";
import type {
  AdminCommandCenterData,
  AdminSessionUser,
  ActivityRow,
  AlertRow,
  AnalyticsSeries,
  ApplicationRow,
  AuditLogRow,
  BlogRow,
  ContactRow,
  DocumentRow,
  JobRow,
  LeadFilter,
  LeadRow,
  MediaRow,
  NotificationPriority,
  NotificationRow,
  ProjectKey,
  ProjectOption,
  ProjectRow,
  ReviewRow,
  NewsletterRow,
  ServiceRow,
  SettingsRow,
  SubscriberRow
} from "@ractysh/types/admin";

const projectOptions: ProjectOption[] = [
  { key: "group", label: "Group Overview", keywords: [] },
  { key: "infrastructure", label: "Infrastructure", keywords: ["infrastructure", "infra", "road", "bridge", "industrial"] },
  { key: "architecture", label: "Architecture", keywords: ["architecture", "architect", "design", "interior", "landscape", "planning"] },
  { key: "construction", label: "Construction", keywords: ["construction", "build", "site", "turnkey", "structural", "civil"] },
  { key: "real-estate", label: "Real Estate", keywords: ["real estate", "real-estate", "property", "development", "residential", "commercial"] },
  { key: "import-export", label: "Import & Export", keywords: ["import", "export", "trade", "logistics", "sourcing"] },
  { key: "otc-exchange", label: "OTC Exchange", keywords: ["otc", "exchange", "crypto", "private desk", "liquidity"] }
];

function iso(value: Date | null | undefined): string | null {
  return value ? value.toISOString() : null;
}

function numberValue(value: Prisma.Decimal | number | string | null | undefined): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value) || 0;
  return value.toNumber();
}

function inferProject(...values: Array<string | null | undefined>): ProjectKey {
  const text = values.filter(Boolean).join(" ").toLowerCase();
  const match = projectOptions.find((project) => project.key !== "group" && project.keywords.some((keyword) => text.includes(keyword)));

  return match?.key || "group";
}

function metadataText(value: Prisma.JsonValue | null | undefined, key: string): string | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const item = value[key];
  return typeof item === "string" ? item : null;
}

function mediaFolder(value: Prisma.JsonValue | null | undefined): string {
  return metadataText(value, "folder") || "Unassigned";
}

function monthKey(value: Date): string {
  return new Intl.DateTimeFormat("en", { month: "short", year: "2-digit" }).format(value);
}

function countBy<T>(rows: T[], label: (row: T) => string | null | undefined) {
  const counts = new Map<string, number>();

  for (const row of rows) {
    const key = label(row)?.trim() || "Unknown";
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  return Array.from(counts, ([itemLabel, value]) => ({ label: itemLabel, value })).sort((first, second) => second.value - first.value);
}

function timeSeries<T>(rows: T[], date: (row: T) => Date): Array<{ label: string; value: number }> {
  const counts = new Map<string, number>();

  for (const row of rows) {
    const key = monthKey(date(row));
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  return Array.from(counts, ([label, value]) => ({ label, value })).slice(-8);
}

function contactLeadStatus(status: string): LeadFilter {
  if (status === "new") return "New";
  if (status === "archived") return "Archived";
  return "Responded";
}

function consultationLeadStatus(status: string): LeadFilter {
  if (status === "new") return "New";
  if (status === "reviewed") return "Read";
  if (status === "archived") return "Archived";
  return "Responded";
}

function careerLeadStatus(status: string): LeadFilter {
  if (status === "new") return "New";
  if (status === "reviewed") return "Read";
  return "Responded";
}

function careerLabel(status: string): string {
  if (status === "new") return "Applied";
  if (status === "reviewed") return "Reviewing";
  if (status === "shortlisted") return "Interview";
  if (status === "hired") return "Selected";
  if (status === "rejected") return "Rejected";
  return status;
}

function groupCount<T extends string>(groups: Array<{ status: T; _count: { _all: number } }>, statuses: T[]): number {
  return groups
    .filter((group) => statuses.includes(group.status))
    .reduce((total, group) => total + group._count._all, 0);
}

function dedupeSubscribers(newsletterRows: SubscriberRow[], legacyRows: SubscriberRow[]): SubscriberRow[] {
  const seen = new Set<string>();
  const rows: SubscriberRow[] = [];

  for (const row of [...newsletterRows, ...legacyRows]) {
    const email = row.email.toLowerCase();
    if (seen.has(email)) continue;
    seen.add(email);
    rows.push(row);
  }

  return rows;
}

async function ensureNotificationStorage() {
  await prisma.$executeRawUnsafe(`
    DO $$
    BEGIN
      CREATE TYPE "NotificationPriority" AS ENUM ('low', 'medium', 'high', 'critical');
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);
  await prisma.$executeRawUnsafe(`
    DO $$
    BEGIN
      CREATE TYPE "NotificationStatus" AS ENUM ('unread', 'read', 'archived');
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "Notification" (
      "id" TEXT NOT NULL,
      "adminId" TEXT,
      "dedupeKey" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "message" TEXT NOT NULL,
      "project" TEXT NOT NULL DEFAULT 'group',
      "priority" "NotificationPriority" NOT NULL DEFAULT 'medium',
      "status" "NotificationStatus" NOT NULL DEFAULT 'unread',
      "entity" TEXT,
      "entityId" TEXT,
      "actionUrl" TEXT,
      "metadata" JSONB,
      "readAt" TIMESTAMP(3),
      "archivedAt" TIMESTAMP(3),
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
    );
  `);
  await prisma.$executeRawUnsafe(`CREATE UNIQUE INDEX IF NOT EXISTS "Notification_dedupeKey_key" ON "Notification"("dedupeKey");`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "Notification_adminId_status_createdAt_idx" ON "Notification"("adminId", "status", "createdAt");`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "Notification_project_status_createdAt_idx" ON "Notification"("project", "status", "createdAt");`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "Notification_priority_createdAt_idx" ON "Notification"("priority", "createdAt");`);
  await prisma.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "Notification_entity_entityId_idx" ON "Notification"("entity", "entityId");`);
  await prisma.$executeRawUnsafe(`
    DO $$
    BEGIN
      ALTER TABLE "Notification" ADD CONSTRAINT "Notification_adminId_fkey"
        FOREIGN KEY ("adminId") REFERENCES "Admin"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
  `);
}

async function syncDerivedNotifications(input: {
  adminId: string;
  contacts: Array<{ id: string; name: string; service: string | null; subject: string | null; createdAt: Date }>;
  consultations: Array<{ id: string; fullName: string; serviceType: string; createdAt: Date }>;
  applications: Array<{ id: string; fullName: string; position: string; createdAt: Date }>;
  subscribers: SubscriberRow[];
  blogs: Array<{ id: string; title: string; category: string; status: string; updatedAt: Date }>;
  services: Array<{ id: string; title: string; category: string; updatedAt: Date; company: { name: string } }>;
}) {
  const rows: Prisma.NotificationCreateManyInput[] = [];
  const recentSubscribers = input.subscribers.slice(0, 60);

  for (const contact of input.contacts.slice(0, 60)) {
    rows.push({
      adminId: input.adminId,
      dedupeKey: `${input.adminId}:contact:${contact.id}`,
      title: "New Contact Inquiry",
      message: `${contact.name} submitted ${contact.subject || contact.service || "a contact inquiry"}.`,
      project: inferProject(contact.service, contact.subject),
      priority: "high",
      entity: "ContactInquiry",
      entityId: contact.id,
      createdAt: contact.createdAt
    });
  }

  for (const consultation of input.consultations.slice(0, 60)) {
    rows.push({
      adminId: input.adminId,
      dedupeKey: `${input.adminId}:consultation:${consultation.id}`,
      title: "New Consultation Request",
      message: `${consultation.fullName} requested consultation for ${consultation.serviceType}.`,
      project: inferProject(consultation.serviceType),
      priority: "critical",
      entity: "Consultation",
      entityId: consultation.id,
      createdAt: consultation.createdAt
    });
  }

  for (const application of input.applications.slice(0, 60)) {
    rows.push({
      adminId: input.adminId,
      dedupeKey: `${input.adminId}:application:${application.id}`,
      title: "New Career Application",
      message: `${application.fullName} applied for ${application.position}.`,
      project: inferProject(application.position),
      priority: "high",
      entity: "CareerApplication",
      entityId: application.id,
      createdAt: application.createdAt
    });
  }

  for (const subscriber of recentSubscribers) {
    rows.push({
      adminId: input.adminId,
      dedupeKey: `${input.adminId}:subscriber:${subscriber.table}:${subscriber.id}`,
      title: "New Newsletter Subscriber",
      message: `${subscriber.email} joined from ${subscriber.source}.`,
      project: "group",
      priority: "medium",
      entity: subscriber.table,
      entityId: subscriber.id,
      createdAt: new Date(subscriber.createdAt)
    });
  }

  for (const blog of input.blogs.filter((blog) => blog.status === "published").slice(0, 60)) {
    rows.push({
      adminId: input.adminId,
      dedupeKey: `${input.adminId}:blog-published:${blog.id}`,
      title: "New Blog Published",
      message: `${blog.title} is live in ${blog.category}.`,
      project: inferProject(blog.category, blog.title),
      priority: "medium",
      entity: "Blog",
      entityId: blog.id,
      createdAt: blog.updatedAt
    });
  }

  for (const service of input.services.slice(0, 60)) {
    rows.push({
      adminId: input.adminId,
      dedupeKey: `${input.adminId}:service-updated:${service.id}:${service.updatedAt.getTime()}`,
      title: "New Service Updated",
      message: `${service.title} was updated for ${service.company.name}.`,
      project: inferProject(service.company.name, service.category, service.title),
      priority: "medium",
      entity: "ServiceOffer",
      entityId: service.id,
      createdAt: service.updatedAt
    });
  }

  if (!rows.length) return;

  await prisma.notification.createMany({
    data: rows,
    skipDuplicates: true
  });
}

function mapBlog(row: {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  coverImageAlt: string | null;
  author: string;
  category: string;
  tags: string[];
  featured: boolean;
  status: string;
  publishedAt: Date | null;
  readTime: string;
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalUrl: string | null;
  views: number;
  likes: number;
  createdAt: Date;
  updatedAt: Date;
}): BlogRow {
  return {
    ...row,
    publishedAt: iso(row.publishedAt),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString()
  };
}

function mapService(row: {
  id: string;
  companyId: string;
  slug: string;
  title: string;
  summary: string;
  description: string | null;
  category: string;
  href: string | null;
  imageUrl: string | null;
  heroContent: Prisma.JsonValue;
  metrics: Prisma.JsonValue;
  images: string[];
  sections: Prisma.JsonValue;
  cta: Prisma.JsonValue;
  seo: Prisma.JsonValue;
  tags: string[];
  status: string;
  position: number;
  updatedAt: Date;
  company: { name: string };
}): ServiceRow {
  return {
    id: row.id,
    companyId: row.companyId,
    companyName: row.company.name,
    title: row.title,
    slug: row.slug,
    summary: row.summary,
    description: row.description,
    category: row.category,
    href: row.href,
    imageUrl: row.imageUrl,
    heroContent: row.heroContent,
    metrics: row.metrics,
    images: row.images,
    sections: row.sections,
    cta: row.cta,
    seo: row.seo,
    tags: row.tags,
    status: row.status,
    position: row.position,
    updatedAt: row.updatedAt.toISOString()
  };
}

function mapProject(row: {
  id: string;
  title: string;
  category: string;
  location: string;
  summary: string;
  status: string;
  updatedAt: Date;
  company: { name: string };
}): ProjectRow {
  return {
    id: row.id,
    source: "Project",
    title: row.title,
    division: row.company.name,
    project: inferProject(row.company.name, row.category, row.title),
    status: row.status,
    category: row.category,
    location: row.location,
    summary: row.summary,
    progress: row.status === "completed" ? 100 : row.status === "active" ? 62 : row.status === "concept" ? 18 : null,
    priority: row.status === "active" ? "high" : "medium",
    budget: null,
    dueDate: null,
    updatedAt: row.updatedAt.toISOString()
  };
}

function mapIngestedProject(row: {
  id: string;
  title: string;
  division: string;
  status: string;
  progress: number;
  priority: string;
  budget: Prisma.Decimal | null;
  location: string | null;
  summary: string | null;
  dueDate: Date | null;
  updatedAt: Date;
}): ProjectRow {
  return {
    id: row.id,
    source: "IngestedProject",
    title: row.title,
    division: row.division,
    project: inferProject(row.division, row.title, row.summary),
    status: row.status,
    category: null,
    location: row.location,
    summary: row.summary,
    progress: row.progress,
    priority: row.priority,
    budget: numberValue(row.budget),
    dueDate: iso(row.dueDate),
    updatedAt: row.updatedAt.toISOString()
  };
}

function notificationProject(value: string): ProjectKey {
  return projectOptions.some((project) => project.key === value) ? (value as ProjectKey) : inferProject(value);
}

export async function getAdminCommandCenterData(admin: AdminSessionUser): Promise<AdminCommandCenterData> {
  await ensureNotificationStorage();

  const [
    contactCount,
    consultationCount,
    applicationCount,
    blogCount,
    publishedBlogCount,
    publishedServiceCount,
    contactGroups,
    consultationGroups,
    applicationGroups,
    blogs,
    newsletters,
    newsletterSubscribers,
    legacySubscribers,
    contacts,
    consultations,
    applications,
    services,
    media,
    jobs,
    settings,
    auditLogs,
    companies,
    projects,
    ingestedProjects,
    documents,
    ingestionEvents,
    pendingComments
  ] = await Promise.all([
    prisma.contactInquiry.count(),
    prisma.consultation.count(),
    prisma.careerApplication.count(),
    prisma.blog.count(),
    prisma.blog.count({ where: { status: "published" } }),
    prisma.serviceOffer.count({ where: { status: "published" } }),
    prisma.contactInquiry.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.consultation.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.careerApplication.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.blog.findMany({ orderBy: { updatedAt: "desc" }, take: 80 }),
    prisma.newsletter.findMany({ orderBy: { updatedAt: "desc" }, take: 80 }),
    prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" }, take: 500 }),
    prisma.subscriber.findMany({ orderBy: { createdAt: "desc" }, take: 500 }),
    prisma.contactInquiry.findMany({ orderBy: { createdAt: "desc" }, take: 80 }),
    prisma.consultation.findMany({ orderBy: { createdAt: "desc" }, take: 80 }),
    prisma.careerApplication.findMany({ orderBy: { createdAt: "desc" }, take: 80 }),
    prisma.serviceOffer.findMany({ include: { company: { select: { name: true } } }, orderBy: [{ position: "asc" }, { updatedAt: "desc" }] }),
    prisma.mediaAsset.findMany({ orderBy: { updatedAt: "desc" }, take: 120 }),
    prisma.careerJob.findMany({ orderBy: { updatedAt: "desc" }, take: 100 }),
    prisma.settings.findMany({ orderBy: { key: "asc" } }),
    prisma.auditLog.findMany({
      include: { admin: { select: { email: true, name: true } } },
      orderBy: { createdAt: "desc" },
      take: 120
    }),
    prisma.companyDivision.findMany({ orderBy: [{ position: "asc" }, { name: "asc" }], select: { id: true, name: true } }),
    prisma.project.findMany({
      include: { company: { select: { name: true } } },
      orderBy: { updatedAt: "desc" },
      take: 120
    }),
    prisma.ingestedProject.findMany({ orderBy: [{ updatedAt: "desc" }], take: 120 }),
    prisma.ingestedDocument.findMany({ orderBy: { uploadDate: "desc" }, take: 120 }),
    prisma.ingestionEvent.findMany({ orderBy: { createdAt: "desc" }, take: 120 }),
    prisma.blogComment.findMany({
      where: { status: "pending" },
      include: { blog: { select: { title: true, category: true } } },
      orderBy: { createdAt: "desc" },
      take: 80
    })
  ]);

  const newsletterSubscriberRows: SubscriberRow[] = newsletterSubscribers.map((subscriber) => ({
    id: subscriber.id,
    email: subscriber.email,
    status: "active",
    source: "newsletter",
    table: "NewsletterSubscriber",
    createdAt: subscriber.createdAt.toISOString()
  }));

  const legacyRows: SubscriberRow[] = legacySubscribers.map((subscriber) => ({
    id: subscriber.id,
    email: subscriber.email,
    status: subscriber.status,
    source: subscriber.source,
    table: "Subscriber",
    createdAt: subscriber.createdAt.toISOString()
  }));

  const subscribers = dedupeSubscribers(newsletterSubscriberRows, legacyRows);
  await syncDerivedNotifications({
    adminId: admin.id,
    contacts,
    consultations,
    applications,
    subscribers,
    blogs,
    services
  });

  const notificationRecords = await prisma.notification.findMany({
    where: { adminId: admin.id },
    orderBy: { createdAt: "desc" },
    take: 160
  });

  const totalLeads = contactCount + consultationCount + applicationCount;
  const newLeads =
    groupCount(contactGroups, ["new"]) +
    groupCount(consultationGroups, ["new"]) +
    groupCount(applicationGroups, ["new"]);
  const readLeads = groupCount(consultationGroups, ["reviewed"]) + groupCount(applicationGroups, ["reviewed"]);
  const respondedLeads =
    groupCount(contactGroups, ["contacted", "qualified", "proposal_sent", "won", "closed"]) +
    groupCount(consultationGroups, ["contacted"]) +
    groupCount(applicationGroups, ["shortlisted", "rejected", "hired"]);
  const archivedLeads = groupCount(contactGroups, ["archived"]) + groupCount(consultationGroups, ["archived"]);

  const contactLeadRows: LeadRow[] = contacts.map((contact) => ({
    id: `contact:${contact.id}`,
    entityId: contact.id,
    kind: "Contact",
    name: contact.name,
    email: contact.email,
    phone: contact.phone,
    company: contact.company,
    service: contact.service,
    message: contact.message,
    status: contactLeadStatus(contact.status),
    rawStatus: contact.status,
    createdAt: contact.createdAt.toISOString()
  }));

  const consultationLeadRows: LeadRow[] = consultations.map((consultation) => ({
    id: `consultation:${consultation.id}`,
    entityId: consultation.id,
    kind: "Consultation",
    name: consultation.fullName,
    email: consultation.emailAddress,
    phone: consultation.phoneNumber,
    company: consultation.companyName,
    service: consultation.serviceType,
    message: consultation.projectDescription,
    status: consultationLeadStatus(consultation.status),
    rawStatus: consultation.status,
    createdAt: consultation.createdAt.toISOString()
  }));

  const careerLeadRows: LeadRow[] = applications.map((application) => ({
    id: `career:${application.id}`,
    entityId: application.id,
    kind: "Career",
    name: application.fullName,
    email: application.email,
    phone: application.phone,
    company: application.position,
    service: application.experience,
    message: application.message,
    status: careerLeadStatus(application.status),
    rawStatus: application.status,
    createdAt: application.createdAt.toISOString()
  }));

  const applicationRows: ApplicationRow[] = applications.map((application) => ({
    id: application.id,
    fullName: application.fullName,
    email: application.email,
    phone: application.phone,
    position: application.position,
    experience: application.experience,
    message: application.message,
    resumeUrl: application.resumeUrl,
    portfolioUrl: application.portfolioUrl,
    status: application.status,
    notes: application.notes,
    createdAt: application.createdAt.toISOString()
  }));

  const contactRows: ContactRow[] = contacts.map((contact) => ({
    id: contact.id,
    name: contact.name,
    email: contact.email,
    phone: contact.phone,
    company: contact.company,
    service: contact.service,
    subject: contact.subject,
    message: contact.message,
    sourcePage: contact.sourcePage,
    status: contact.status,
    notes: contact.notes,
    createdAt: contact.createdAt.toISOString()
  }));

  const mediaRows: MediaRow[] = media.map((asset) => ({
    id: asset.id,
    title: asset.title,
    altText: asset.altText,
    kind: asset.kind,
    url: asset.url,
    folder: mediaFolder(asset.metadata),
    provider: asset.provider,
    providerId: asset.providerId,
    mimeType: asset.mimeType,
    size: asset.size,
    createdAt: asset.createdAt.toISOString(),
    updatedAt: asset.updatedAt.toISOString()
  }));

  const projectRows: ProjectRow[] = [
    ...projects.map(mapProject),
    ...ingestedProjects.map(mapIngestedProject)
  ].sort((first, second) => Date.parse(second.updatedAt) - Date.parse(first.updatedAt));

  const documentRows: DocumentRow[] = documents.map((document) => ({
    id: document.id,
    filename: document.filename,
    category: document.category,
    projectId: document.projectId,
    projectName: document.projectName,
    url: document.url,
    provider: document.provider,
    size: document.size,
    uploadedBy: document.uploadedBy,
    uploadDate: document.uploadDate.toISOString()
  }));

  const newsletterIssueRows: NewsletterRow[] = newsletters.map((newsletter) => ({
    id: newsletter.id,
    title: newsletter.title,
    slug: newsletter.slug,
    excerpt: newsletter.excerpt,
    content: newsletter.content,
    coverImage: newsletter.coverImage,
    category: newsletter.category,
    author: newsletter.author,
    featured: newsletter.featured,
    status: newsletter.status,
    publishDate: iso(newsletter.publishDate),
    tags: newsletter.tags,
    readTime: newsletter.readTime,
    views: newsletter.views,
    updatedAt: newsletter.updatedAt.toISOString()
  }));

  const jobRows: JobRow[] = jobs.map((job) => ({
    id: job.id,
    title: job.title,
    slug: job.slug,
    location: job.location,
    type: job.type,
    summary: job.summary,
    description: job.description,
    status: job.status,
    updatedAt: job.updatedAt.toISOString()
  }));

  const settingRows: SettingsRow[] = settings.map((setting) => ({
    id: setting.id,
    key: setting.key,
    label: setting.label,
    scope: setting.scope,
    value: setting.value,
    updatedAt: setting.updatedAt.toISOString()
  }));

  const auditRows: AuditLogRow[] = auditLogs.map((log) => ({
    id: log.id,
    actor: log.admin?.name || log.admin?.email || "System",
    action: log.action,
    entity: log.entity,
    entityId: log.entityId,
    summary: log.summary,
    createdAt: log.createdAt.toISOString()
  }));

  const notificationRows: NotificationRow[] = notificationRecords.map((notification) => ({
    id: notification.id,
    title: notification.title,
    message: notification.message,
    project: notificationProject(notification.project),
    priority: notification.priority,
    status: notification.status,
    entity: notification.entity,
    entityId: notification.entityId,
    actionUrl: notification.actionUrl,
    createdAt: notification.createdAt.toISOString(),
    readAt: iso(notification.readAt),
    archivedAt: iso(notification.archivedAt)
  }));

  const activityRows: ActivityRow[] = [
    ...auditRows.map((log) => ({
      id: `audit:${log.id}`,
      title: log.summary,
      detail: `${log.action} ${log.entity}`,
      actor: log.actor,
      action: log.action,
      entity: log.entity,
      project: inferProject(log.entity, log.summary),
      priority: (log.action === "delete" ? "high" : log.action === "publish" ? "medium" : "low") as NotificationPriority,
      createdAt: log.createdAt
    })),
    ...ingestionEvents.map((event) => ({
      id: `ingestion:${event.id}`,
      title: event.aiSummary || `${event.entityType} ${event.status}`,
      detail: `${event.sourceType} from ${event.source}`,
      actor: "System",
      action: event.status,
      entity: event.entityType,
      project: inferProject(event.service, event.location, event.source, event.aiSummary),
      priority: event.priority as NotificationPriority,
      createdAt: event.createdAt.toISOString()
    }))
  ].sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt)).slice(0, 120);

  const criticalAlerts: AlertRow[] = [
    ...notificationRows
      .filter((notification) => notification.status === "unread" && ["critical", "high"].includes(notification.priority))
      .map((notification) => ({
        id: `notification:${notification.id}`,
        title: notification.title,
        detail: notification.message,
        project: notification.project,
        priority: notification.priority,
        createdAt: notification.createdAt
      })),
    ...ingestionEvents
      .filter((event) => event.status === "failed")
      .map((event) => ({
        id: `ingestion-failed:${event.id}`,
        title: "Ingestion Failed",
        detail: event.errorMessage || event.aiSummary || `${event.sourceType} failed.`,
        project: inferProject(event.service, event.location, event.source),
        priority: "critical" as NotificationPriority,
        createdAt: event.createdAt.toISOString()
      }))
  ].sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt)).slice(0, 24);

  const pendingReviews: ReviewRow[] = [
    ...contactLeadRows
      .filter((lead) => lead.status === "New")
      .slice(0, 16)
      .map((lead) => ({
        id: lead.id,
        title: lead.name,
        detail: lead.service || lead.message,
        type: lead.kind,
        project: inferProject(lead.service, lead.company, lead.message),
        priority: "high" as NotificationPriority,
        createdAt: lead.createdAt
      })),
    ...consultationLeadRows
      .filter((lead) => lead.status === "New")
      .slice(0, 16)
      .map((lead) => ({
        id: lead.id,
        title: lead.name,
        detail: lead.service || lead.message,
        type: lead.kind,
        project: inferProject(lead.service, lead.company, lead.message),
        priority: "critical" as NotificationPriority,
        createdAt: lead.createdAt
      }))
  ].sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt)).slice(0, 24);

  const approvalQueue: ReviewRow[] = [
    ...blogs
      .filter((blog) => blog.status === "draft" || blog.status === "scheduled")
      .slice(0, 20)
      .map((blog) => ({
        id: `blog:${blog.id}`,
        title: blog.title,
        detail: `${blog.status} blog in ${blog.category}`,
        type: "Blog",
        project: inferProject(blog.category, blog.title),
        priority: "medium" as NotificationPriority,
        createdAt: blog.updatedAt.toISOString()
      })),
    ...newsletters
      .filter((newsletter) => newsletter.status === "draft" || newsletter.status === "scheduled")
      .slice(0, 20)
      .map((newsletter) => ({
        id: `newsletter:${newsletter.id}`,
        title: newsletter.title,
        detail: `${newsletter.status} newsletter campaign`,
        type: "Newsletter",
        project: "group" as ProjectKey,
        priority: "medium" as NotificationPriority,
        createdAt: newsletter.updatedAt.toISOString()
      })),
    ...services
      .filter((service) => service.status === "draft")
      .slice(0, 20)
      .map((service) => ({
        id: `service:${service.id}`,
        title: service.title,
        detail: `Draft service for ${service.company.name}`,
        type: "Service",
        project: inferProject(service.company.name, service.category, service.title),
        priority: "medium" as NotificationPriority,
        createdAt: service.updatedAt.toISOString()
      })),
    ...pendingComments.map((comment) => ({
      id: `comment:${comment.id}`,
      title: `Comment waiting approval`,
      detail: `${comment.authorName} on ${comment.blog.title}`,
      type: "Comment",
      project: inferProject(comment.blog.category, comment.blog.title),
      priority: "medium" as NotificationPriority,
      createdAt: comment.createdAt.toISOString()
    }))
  ].sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt)).slice(0, 32);

  const activeProjectCount = projectRows.filter((project) => project.status === "active").length;
  const revenuePipeline = ingestedProjects.reduce((total, project) => total + numberValue(project.budget), 0);
  const openOpportunities = totalLeads - archivedLeads;
  const analytics: AnalyticsSeries[] = [
    { key: "leadSources", label: "Lead Sources", points: countBy([...contactLeadRows, ...consultationLeadRows, ...careerLeadRows], (lead) => lead.kind) },
    {
      key: "conversionRate",
      label: "Conversion Rate",
      format: "percent",
      points: [
        { label: "Responded", value: totalLeads ? Math.round((respondedLeads / totalLeads) * 100) : 0 },
        { label: "Archived", value: totalLeads ? Math.round((archivedLeads / totalLeads) * 100) : 0 },
        { label: "Unread", value: totalLeads ? Math.round((newLeads / totalLeads) * 100) : 0 }
      ]
    },
    { key: "consultationGrowth", label: "Consultation Growth", points: timeSeries(consultations, (row) => row.createdAt) },
    { key: "blogPerformance", label: "Blog Performance", points: blogs.slice(0, 12).map((blog) => ({ label: blog.title, value: blog.views })) },
    { key: "subscriberGrowth", label: "Subscriber Growth", points: timeSeries(subscribers, (row) => new Date(row.createdAt)) },
    { key: "careerApplications", label: "Career Applications", points: countBy(applications, (application) => careerLabel(application.status)) }
  ];

  return {
    admin,
    generatedAt: new Date().toISOString(),
    projectOptions,
    overview: [
      { key: "contactRequests", label: "Contact Requests", value: contactCount, detail: "ContactInquiry records" },
      { key: "consultationRequests", label: "Consultation Requests", value: consultationCount, detail: "Consultation records" },
      { key: "careerApplications", label: "Career Applications", value: applicationCount, detail: "CareerApplication records" },
      { key: "newsletterSubscribers", label: "Newsletter Subscribers", value: subscribers.length, detail: "Unique subscriber emails" },
      { key: "blogPosts", label: "Blog Posts", value: blogCount, detail: "Blog records" },
      { key: "publishedServices", label: "Published Services", value: publishedServiceCount, detail: "Published ServiceOffer records" }
    ],
    executiveMetrics: [
      { key: "revenuePipeline", label: "Revenue Pipeline", value: revenuePipeline, detail: "Open project budgets", format: "currency" },
      { key: "openOpportunities", label: "Open Opportunities", value: openOpportunities, detail: "Lead pipeline not archived" },
      { key: "unreadLeads", label: "Unread Leads", value: newLeads, detail: "Pipeline items still marked new" },
      { key: "projectsActive", label: "Projects Active", value: activeProjectCount, detail: "Active project records" },
      { key: "consultations", label: "Consultations", value: consultationCount, detail: "Consultation requests" },
      { key: "applications", label: "Applications", value: applicationCount, detail: "Career applications" },
      { key: "subscribers", label: "Subscribers", value: subscribers.length, detail: "Newsletter subscribers" }
    ],
    pipeline: [
      { label: "New", value: newLeads },
      { label: "Read", value: readLeads },
      { label: "Responded", value: respondedLeads },
      { label: "Archived", value: archivedLeads }
    ],
    revenuePipeline,
    openOpportunities,
    leads: [...contactLeadRows, ...consultationLeadRows, ...careerLeadRows].sort(
      (first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt)
    ),
    projects: projectRows,
    documents: documentRows,
    blogs: blogs.map(mapBlog),
    subscribers,
    newsletters: newsletterIssueRows,
    services: services.map(mapService),
    media: mediaRows,
    jobs: jobRows,
    applications: applicationRows,
    contacts: contactRows,
    settings: settingRows,
    auditLogs: auditRows,
    notifications: notificationRows,
    unreadNotifications: notificationRows.filter((notification) => notification.status === "unread").length,
    activities: activityRows,
    criticalAlerts,
    pendingReviews,
    approvalQueue,
    analytics,
    companies
  };
}
