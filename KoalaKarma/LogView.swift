import SwiftUI

/// The action list. One tap logs an action and closes the sheet.
struct LogView: View {
    @Environment(\.dismiss) private var dismiss
    var onLog: (KarmaAction) -> Void

    var body: some View {
        NavigationStack {
            List {
                ForEach(KarmaCategory.allCases) { category in
                    Section {
                        ForEach(ActionCatalog.actions(in: category)) { action in
                            Button {
                                onLog(action)
                                dismiss()
                            } label: {
                                HStack {
                                    Text(action.title).foregroundStyle(.primary)
                                    Spacer()
                                    Text("+\(action.points)")
                                        .font(.headline)
                                        .foregroundStyle(.orange)
                                }
                            }
                        }
                    } header: {
                        Label(category.rawValue, systemImage: category.symbol)
                    }
                }
            }
            .navigationTitle("Log kindness")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Close") { dismiss() }
                }
            }
        }
    }
}
