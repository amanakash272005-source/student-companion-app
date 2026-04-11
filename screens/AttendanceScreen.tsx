const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  overallStatsCard: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    marginBottom: Spacing.lg,
  },

  overallStatsContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },

  statDivider: {
    width: 1,
    height: 50,
    marginHorizontal: Spacing.lg,
  },

  formCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },

  formActions: {
    flexDirection: "row",
    gap: Spacing.md,
  },

  subjectCard: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },

  subjectHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.lg,
  },

  subjectTitleContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.md,
    flex: 1,
  },

  subjectIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.lg,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },

  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    justifyContent: "center",
    alignItems: "center",
  },

  statsGrid: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },

  statItem: {
    flex: 1,
    alignItems: "center",
  },

  progressTrack: {
    height: 12,
    borderRadius: BorderRadius.full,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: BorderRadius.full,
  },

  actionButtons: {
    flexDirection: "row",
    gap: Spacing.md,
  },

  listContent: {
    paddingBottom: Spacing.xxl,
  },
});