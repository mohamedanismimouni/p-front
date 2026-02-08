import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgFor, NgIf } from '@angular/common';

@Component({
  selector: 'app-breadcrumb',
  imports: [RouterLink, NgFor, NgIf],
  templateUrl: './breadcrumb.html',
  styleUrl: './breadcrumb.scss',
})
export class Breadcrumb {

  @Input() items: BreadcrumbItem[] = [];

}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}