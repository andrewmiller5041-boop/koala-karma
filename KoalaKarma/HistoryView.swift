import SwiftUI
import SwiftData

/// Past days, newest first, with total points and what was logged.
struct HistoryView: View {
    @Query(sort: \LogEntry.date, order: .reverse) private var entries: [LogEntry]

    private var days: [(day: Date, entries: [LogEntry])] {
        let grouped = Dictionary(grouping: entries) { Calendar.current.startOfDay(for: $0.date) }
        return grouped
            .map { (day: $0.key, entries: $0.value) }
            .sorted { $0.day > $1.day }
    }

    var body: some View {
        List {
            if days.isEmpty {
                Text("Nothing logged yet. Your koala is ready when you are!")
                    .foregroundStyle(.secondary)
            }
            ForEach(days, id: \.day) { group in
                Section {
                    ForEach(group.entries) { entry in
                        HStack {
                            Text(entry.title)
                            Spacer()
                            Text("+\(entry.points)").foregroundStyle(.orange)
                        }
                    }
                } header: {
                    HStack {
                        Text(group.day, style: .date)
                        Spacer()
                        Text("\(group.entries.reduce(0) { $0 + $1.points }) pts")
                    }
                }
            }
        }
        .navigationTitle("History")
    }
}
