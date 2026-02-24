import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AgentService } from 'src/app/services/agent/agent.service';
import { Alertes } from 'src/app/util/alerte';

@Component({
  selector: 'app-add-agent',
  templateUrl: './add-agent.component.html',
  styleUrls: ['./add-agent.component.scss']
})
export class AddAgentComponent implements OnInit, OnChanges {

  @Input() agentToUpdate: any = null;
  @Input() isSearch: boolean = false;
  @Output() submitted = new EventEmitter<void>();

  form!: FormGroup;

  sexeOptions = [
    { name: 'MASCULIN', description: 'Masculin' },
    { name: 'FEMININ',  description: 'Féminin'  },
  ];

  statutOptions = [
    { name: 'ACTIF',    description: 'Actif'      },
    { name: 'CONGE',    description: 'En congé'   },
    { name: 'SUSPENDU', description: 'Suspendu'   },
    { name: 'SORTI',    description: 'Sorti'      },
  ];

  get isEditMode(): boolean {
    return !!this.agentToUpdate;
  }

  constructor(
    private fb: FormBuilder,
    private agentService: AgentService,
    private modalService: NgbModal
  ) {}

  ngOnInit(): void {
    this.initForm();
    if (this.agentToUpdate) {
      this.populateForm();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['agentToUpdate'] && !changes['agentToUpdate'].firstChange) {
      this.initForm();
      if (this.agentToUpdate) {
        this.populateForm();
      }
    }
  }

  initForm(): void {
    const req = this.isSearch ? [] : [Validators.required];
    this.form = this.fb.group({
      nom:          ['', req],
      prenom:       [''],
      matricule:    ['', req],
      email:        ['', this.isSearch ? [] : [Validators.required, Validators.email]],
      description:  [''],
      age:          [null],
      dateNaissance:['', req],
      sexe:         [''],
      telephone:    ['', req],
      statutAgent:  [''],
      notes:        [null],
    });
  }

  populateForm(): void {
    const a = this.agentToUpdate;
    this.form.patchValue({
      nom:          a.nom,
      prenom:       a.prenom,
      matricule:    a.matricule,
      email:        a.email,
      description:  a.description,
      age:          a.age,
      dateNaissance: a.dateNaissance ? a.dateNaissance.substring(0, 10) : '',
      sexe:         a.sexe?.name || a.sexe,
      telephone:    a.telephone,
      statutAgent:  a.statutAgent?.name || a.statutAgent,
      notes:        a.notes,
    });
  }

  create(): void {
    this.agentService.createAgent(this.form.value).subscribe({
      next: () => {
        Alertes.alerteAddSuccess('Enregistrement réussi');
        this.submitted.emit();
        this.modalService.dismissAll();
      },
      error: err => Alertes.alerteAddDanger(err.error?.message || 'Erreur')
    });
  }

  update(): void {
    this.agentService.updateAgent(this.agentToUpdate.id, this.form.value).subscribe({
      next: () => {
        Alertes.alerteUpdateSuccess('Modification réussie');
        this.submitted.emit();
        this.modalService.dismissAll();
      },
      error: err => Alertes.alerteAddDanger(err.error?.message || 'Erreur')
    });
  }

  save(): void {
    if (this.isEditMode) {
      this.update();
    } else {
      this.create();
    }
  }

  close(): void {
    this.modalService.dismissAll();
  }
}