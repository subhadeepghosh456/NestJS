import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { HashTag } from './hashtag.entity';
import { In, Repository } from 'typeorm';
import { CreateHashTag } from './dtos/create-hashtag.dto';

@Injectable()
export class HashtagService {
    constructor(
        @InjectRepository(HashTag)
        private readonly hashTagRepository:Repository<HashTag>
    ){}

    public async createHashTag(createHashTagDto:CreateHashTag){
        let hashtag = this.hashTagRepository.create(createHashTagDto);
        return await this.hashTagRepository.save(hashtag);
    }

    public async findHashTags(hashtags:number[]){
        return await this.hashTagRepository.find({
            where:{id:In(hashtags)}
        })
    }

    public async deleteHashTag(id:number){
         await this.hashTagRepository.delete({id:id});
         return {message:`Hashtag with id ${id} deleted successfully`};
    }

      public async softDeleteHashTag(id:number){
        console.log("Here")
         await this.hashTagRepository.softDelete({id:id});
         return {message:`Hashtag with id ${id} soft deleted successfully`};
    }
}
