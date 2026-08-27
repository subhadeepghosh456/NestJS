import { Inject, Injectable } from '@nestjs/common';
import {
  FindManyOptions,
  FindOptionsRelations,
  FindOptionsWhere,
  ObjectLiteral,
  Repository,
} from 'typeorm';
import { PaginationQueryDto } from './dto/pagination-query.dto';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { URL } from 'node:url';
import { Paginated } from './paginater.interface';

@Injectable()
export class PaginationProvider {

  constructor(
    @Inject(REQUEST) private readonly request:Request
  ){}


  public async paginateQuery<T extends ObjectLiteral>(
    paginationQueryDto: PaginationQueryDto,
    repository: Repository<T>,
    where?: FindOptionsWhere<T>,
    // relations?: string[]
    relations?: FindOptionsRelations<T> 
  ):Promise<Paginated<T>> {
    const findOptions: FindManyOptions<T> = {
      skip: (paginationQueryDto.page - 1) * paginationQueryDto.limit,
      take: paginationQueryDto.limit,
    };

    if(where){
        findOptions.where = where;
    }

    if(relations){
      findOptions.relations = relations;
    }
    const result =  await repository.find(findOptions);

    const totalItems = await repository.count(findOptions.where ? { where: findOptions.where } : undefined);
    const totalPages = Math.ceil(totalItems / paginationQueryDto.limit);
    const nextPage = paginationQueryDto.page===totalPages ? paginationQueryDto.page : paginationQueryDto.page+1;
    const prevPage = paginationQueryDto.page===1 ? paginationQueryDto.page : paginationQueryDto.page-1;
    const baseUrl = this.request.protocol + '://'+this.request.headers.host+'/';
    const newUrl = new URL(this.request.url,baseUrl);

    console.log("newUrl",newUrl);
    const response:Paginated<T>={
      data: result,
      meta:{
        itemsPerPage:paginationQueryDto.limit,
        totalItems:totalItems,
        currentPage:paginationQueryDto.page,
        totalPages:totalPages
      },
      links:{
        first:`${newUrl.origin}${newUrl.pathname}?limit=${paginationQueryDto.limit}&page=${paginationQueryDto.page}`,
        last:`${newUrl.origin}${newUrl.pathname}?limit=${paginationQueryDto.limit}&page=${totalPages}`,
        current:`${newUrl.origin}${newUrl.pathname}?limit=${paginationQueryDto.limit}&page=${paginationQueryDto.page}`,
        next:`${newUrl.origin}${newUrl.pathname}?limit=${paginationQueryDto.limit}&page=${nextPage}`,
        previous:`${newUrl.origin}${newUrl.pathname}?limit=${paginationQueryDto.limit}&page=${prevPage}`
      }
    }
    return response;
  }
}
