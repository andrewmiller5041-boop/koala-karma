import SwiftUI
import SwiftData

struct HomeView: View {
    @Environment(\.modelContext) private var context
    @Environment(\.scenePhase) private var scenePhase
    @Query(sort: \LogEntry.date, order: .reverse) private var entries: [LogEntry]

    @AppStorage("startDate") private var startDateInterval: Double = 0
    @AppStorage("nudgesOn") private var nudgesOn = true
    @AppStorage("promptsOn") private var promptsOn = true

    @State private var showingLog = false

    private let engine = KarmaEngine()

    // MARK: - Today's numbers

    private var startDate: Date {
        startDateInterval == 0 ? .now : Date(timeIntervalSince1970: startDateInterval)
    }
    private var pointsByDay: [Date: Int] { engine.pointsByDay(entries) }
    private var todayPoints: Int { pointsByDay[Calendar.current.startOfDay(for: .now), default: 0] }
    private var todayGoal: Int { engine.goal(for: .now, startDate: startDate, pointsByDay: pointsByDay) }
    private var progress: Double { min(Double(todayPoints) / Double(todayGoal), 1) }

    var body: some View {
        NavigationStack {
            VStack(spacing: 20) {
                KoalaView(progress: progress)

                VStack(spacing: 8) {
                    Text("\(todayPoints) / \(todayGoal) karma today")
                        .font(.title2.bold())
                    ProgressView(value: progress)
                        .tint(.orange)
                        .padding(.horizontal, 40)
                    if progress >= 1 {
                        Text("Goal reached! Your koala is glowing.")
                            .foregroundStyle(.secondary)
                    }
                }

                HStack(spacing: 24) {
                    streakBadge("Days", engine.dailyStreak(today: .now, pointsByDay: pointsByDay))
                    streakBadge("Weeks", engine.periodStreak(.weekOfYear, today: .now, pointsByDay: pointsByDay))
                    streakBadge("Months", engine.periodStreak(.month, today: .now, pointsByDay: pointsByDay))
                }

                Spacer()

                Button {
                    showingLog = true
                } label: {
                    Label("Log kindness", systemImage: "plus.circle.fill")
                        .font(.title3.bold())
                        .frame(maxWidth: .infinity)
                        .padding()
                }
                .buttonStyle(.borderedProminent)
                .tint(.orange)
                .padding(.horizontal)
            }
            .padding(.vertical)
            .navigationTitle("Koala Karma")
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    NavigationLink { HistoryView() } label: { Image(systemName: "calendar") }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    NavigationLink {
                        SettingsView(onChange: { refreshNotifications() })
                    } label: { Image(systemName: "gearshape") }
                }
            }
            .sheet(isPresented: $showingLog) {
                LogView { action in
                    context.insert(LogEntry(action: action))
                    try? context.save()
                    // The list of entries updates a moment later, so count the new points here.
                    refreshNotifications(extraPoints: action.points)
                }
            }
        }
        .task {
            if startDateInterval == 0 {
                startDateInterval = Date.now.timeIntervalSince1970
                _ = await NotificationManager.requestPermission()
            }
            refreshNotifications()
        }
        .onChange(of: scenePhase) { _, newPhase in
            if newPhase == .active { refreshNotifications() }
        }
    }

    private func streakBadge(_ label: String, _ value: Int) -> some View {
        VStack {
            Text("\(value)").font(.title.bold())
            Text(label).font(.caption).foregroundStyle(.secondary)
        }
        .frame(minWidth: 70)
    }

    private func refreshNotifications(extraPoints: Int = 0) {
        NotificationManager.refresh(
            goalMetToday: todayPoints + extraPoints >= todayGoal,
            nudgesOn: nudgesOn,
            promptsOn: promptsOn
        )
    }
}
