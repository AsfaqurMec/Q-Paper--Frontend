import { AdminCurriculumView } from "@/components/admin-curriculum-view";
import { api } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function AdminCurriculumPage() {
  const [classes, subjects, chapters, stats, tree] = await Promise.all([
    api.curriculumClasses("status=all").catch(() => []),
    api.curriculumSubjects("status=all").catch(() => []),
    api.curriculumChapters("status=all").catch(() => []),
    api.curriculumStats().catch(() => null),
    api.questionBankHierarchy().catch(() => [])
  ]);

  return (
    <AdminCurriculumView
      initialClasses={classes}
      initialSubjects={subjects}
      initialChapters={chapters}
      initialStats={stats}
      initialTree={tree}
    />
  );
}
