import { Component, OnInit, TemplateRef } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { log } from 'console';
import { AgentService } from 'src/app/services/agent/agent.service';
import { Alertes } from 'src/app/util/alerte';

@Component({
  selector: 'app-list-agent',
  templateUrl: './list-agent.component.html',
  styleUrls: ['./list-agent.component.scss']
})
export class ListAgentComponent implements OnInit {

  dataSource: any = { payload: [] };
  agentToUpdate: any;
  isSearchMode: boolean = false;
  pageOptions: any = { page: 0, size: 10 };
  loadingIndicator = false;

  displayedColumns: string[] = [
    'nom', 'prenom', 'matricule', 'email',
    'age', 'dateNaissance', 'sexe', 'telephone',
    'statutAgent', 'notes', 'description', 'actions'
  ];

  constructor(
    private modalService: NgbModal,
    private agentService: AgentService,
  ) {}

  ngOnInit(): void {
    this.getAllAgents();
  }

  getAllAgents(): void {
    this.loadingIndicator = true;
    this.agentService.getAllAgents(this.pageOptions).subscribe({
      next: response => {
        this.dataSource = response;
        this.loadingIndicator = false;
      },
      error: () => {
        Alertes.alerteAddDanger('Erreur lors du chargement des agents');
        this.loadingIndicator = false;
      }
    });
  }

  deleteAgent(agent: any): void {
    Alertes.confirmAction('Voulez-vous supprimer ?', 'Cet agent sera définitivement supprimé', () => {
      this.agentService.deleteAgent(agent).subscribe({
        next: () => {
          Alertes.alerteAddSuccess('Suppression réussie');
          this.getAllAgents();
        },
        error: err => Alertes.alerteAddDanger(err.error?.message || 'Erreur lors de la suppression')
      });
    });
  }

  openAddAgent(content: TemplateRef<any>): void {
    this.agentToUpdate = null;
    this.isSearchMode = false;
    this.modalService.open(content, { size: 'lg', backdrop: 'static' });
  }

  openSearch(content: TemplateRef<any>): void {
    this.agentToUpdate = null;
    this.isSearchMode = true;
    this.modalService.open(content, { size: 'lg', backdrop: 'static' });
  }

  openEditAgent(content: TemplateRef<any>, agent: any): void {
    this.agentToUpdate = agent;
    this.isSearchMode = false;
    this.modalService.open(content, { size: 'lg', backdrop: 'static' });
  }

  onSubmitted(): void {
    this.getAllAgents();
  }

  paginate(page: number): void {
    this.pageOptions.page = page - 1;
    this.getAllAgents();
  }
}