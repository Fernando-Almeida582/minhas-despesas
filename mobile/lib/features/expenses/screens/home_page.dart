import '../widgets/expense_tile.dart';
import '../widgets/expense_form.dart';
import '../widgets/month_summary_card.dart';
import 'package:flutter/material.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:intl/intl.dart';
import '../../auth/services/auth_service.dart';
import '../controllers/home_controller.dart';
import '../controllers/expense_controller.dart';
import '../models/expense.dart';
import '../widgets/month_picker_dialog.dart';
import '../widgets/edit_expense_dialog.dart';

class HomePage extends StatefulWidget {
  final AuthService auth;
  final User user;

  const HomePage({super.key, required this.auth, required this.user});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  late final controller =
      HomeController(widget.auth, context.read<ExpenseCubit>());

  GlobalKey<FormState> get form => controller.form;

  TextEditingController get name => controller.name;

  TextEditingController get amount => controller.amount;

  bool get leaving => controller.leaving;

  DateTime get selectedMonth => controller.selectedMonth;

  @override
  void dispose() {
    controller.dispose();
    super.dispose();
  }

  void moveMonth(int offset) => controller.moveMonth(offset);

  Future<void> logout() async {
    await controller.logout();
    if (mounted && controller.message != null)
      ScaffoldMessenger.of(context)
          .showSnackBar(SnackBar(content: Text(controller.message!)));
  }

  Future<void> selectMonth() async {
    final result = await showMonthPickerDialog(context, selectedMonth);
    if (mounted && result != null) controller.selectMonth(result);
  }

  Future<void> editExpense(Expense item) async {
    final result = await showEditExpenseDialog(context, item);
    if (mounted && result != null)
      await controller.updateExpense(item.id, result.name, result.cents);
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
      listenable: controller,
      builder: (context, _) => Scaffold(
          appBar: AppBar(title: const Text('Minhas despesas'), actions: [
            IconButton(
                tooltip: 'Sair',
                onPressed: leaving ? null : logout,
                icon: const Icon(Icons.logout))
          ]),
          body: SafeArea(child: BlocBuilder<ExpenseCubit, ExpenseState>(
              builder: (context, state) {
            final cubit = context.read<ExpenseCubit>();
            final visible = state.forMonth(selectedMonth);
            final now = DateTime(DateTime.now().year, DateTime.now().month);
            return Center(
                child: ConstrainedBox(
                    constraints: const BoxConstraints(maxWidth: 650),
                    child:
                        ListView(padding: const EdgeInsets.all(22), children: [
                      Text(
                          'Olá, ${widget.user.displayName ?? widget.user.email ?? ''}',
                          style: Theme.of(context).textTheme.titleMedium),
                      const SizedBox(height: 18),
                      Row(children: [
                        IconButton(
                            tooltip: 'Mês anterior',
                            onPressed: state.busy ||
                                    leaving ||
                                    selectedMonth == DateTime(1900, 1)
                                ? null
                                : () => moveMonth(-1),
                            icon: const Icon(Icons.chevron_left)),
                        Expanded(
                            child: OutlinedButton(
                                onPressed:
                                    state.busy || leaving ? null : selectMonth,
                                child: Text(
                                    DateFormat('MMMM / yyyy', 'pt_BR')
                                        .format(selectedMonth),
                                    textAlign: TextAlign.center))),
                        IconButton(
                            tooltip: 'Próximo mês',
                            onPressed: state.busy ||
                                    leaving ||
                                    selectedMonth == DateTime(2100, 12)
                                ? null
                                : () => moveMonth(1),
                            icon: const Icon(Icons.chevron_right)),
                      ]),
                      Align(
                          alignment: Alignment.centerRight,
                          child: TextButton(
                              onPressed: state.busy || leaving
                                  ? null
                                  : () => controller.selectMonth(now),
                              child: const Text('Mês atual'))),
                      Text(
                          selectedMonth.isBefore(now)
                              ? 'Mês passado'
                              : selectedMonth.isAfter(now)
                                  ? 'Planejamento futuro'
                                  : 'Mês atual',
                          style: const TextStyle(color: Colors.grey)),
                      const SizedBox(height: 12),
                      MonthSummaryCard(
                          total: state.totalForMonth(selectedMonth),
                          count: visible.length),
                      const SizedBox(height: 16),
                      Semantics(
                          liveRegion: true,
                          child: Text(
                              state.busy || state.pending
                                  ? 'Salvando… Aguarde a confirmação do servidor.'
                                  : state.fromCache
                                      ? 'Dados em cache. Aguardando conexão.'
                                      : state.ready
                                          ? 'Despesas sincronizadas com sua conta.'
                                          : 'Conectando ao Firestore…',
                              style: const TextStyle(
                                  fontSize: 12, color: Colors.grey))),
                      const SizedBox(height: 24),
                      Text('Adicionar uma despesa',
                          style: Theme.of(context).textTheme.titleLarge),
                      const SizedBox(height: 8),
                      Text(
                          'Mês de referência: ${DateFormat('MM/yyyy').format(selectedMonth)}'),
                      const SizedBox(height: 16),
                      ExpenseForm(
                          formKey: form,
                          name: name,
                          amount: amount,
                          busy: state.busy,
                          leaving: leaving,
                          onSubmit: () async {
                            if (await controller.addExpense() && mounted)
                              FocusScope.of(context).unfocus();
                          }),
                      if (state.busy || state.loading)
                        const Padding(
                            padding: EdgeInsets.all(16),
                            child: LinearProgressIndicator()),
                      if (state.error != null)
                        Padding(
                            padding: const EdgeInsets.symmetric(vertical: 12),
                            child: Text(state.error!,
                                style: const TextStyle(color: Colors.red))),
                      if (!state.ready && !state.loading && !state.busy)
                        TextButton(
                            onPressed: cubit.load,
                            child: const Text('Tentar carregar novamente')),
                      const SizedBox(height: 28),
                      Text('Despesas do mês',
                          style: Theme.of(context).textTheme.titleLarge),
                      if (state.ready && visible.isEmpty)
                        const Padding(
                            padding: EdgeInsets.all(26),
                            child: Text(
                                'Nenhuma despesa neste mês. Adicione um gasto ou escolha outro mês.',
                                textAlign: TextAlign.center)),
                      for (final item in visible.reversed)
                        ExpenseTile(
                            item: item,
                            onEdit: state.busy || leaving
                                ? null
                                : () => editExpense(item),
                            onDelete: state.busy || leaving
                                ? null
                                : () async {
                                    final confirmed =
                                        await confirmExpenseDeletion(
                                            context, item);
                                    if (confirmed && mounted)
                                      await controller.removeExpense(item.id);
                                  }),
                    ])));
          }))));
}
